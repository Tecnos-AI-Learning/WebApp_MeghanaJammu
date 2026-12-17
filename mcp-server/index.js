// MCP server for the Tokyo Travel Guide: gives Claude 3 read-only tools.
// It only calls the public API. It never uses MySQL or the .env file.
//
// Claude talks to this program through stdin and stdout, so never use
// console.log here: it would mix with the MCP messages. Use console.error.
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';

const SERVER_URL = 'http://localhost:5000';

// Every request to the API goes through this function.
async function getJson(path) {
  let res;
  try {
    res = await fetch(`${SERVER_URL}/api${path}`, { signal: AbortSignal.timeout(10_000) });
  } catch (err) {
    console.error('API request failed:', err.message);
    throw new Error(
      `Cannot reach the Tokyo Guide API at ${SERVER_URL}. Start it with: cd server, then npm run dev`
    );
  }

  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    throw new Error(data?.error || `The API returned an unexpected answer (status ${res.status})`);
  }
  return data;
}

// Runs a tool and turns its result, or its error, into an MCP answer.
async function answer(getResult) {
  try {
    const result = await getResult();
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  } catch (err) {
    return { content: [{ type: 'text', text: err.message }], isError: true };
  }
}

async function findSpots(category, neighborhood) {
  // 1. Which neighborhoods have spots in this category?
  const found = await getJson(`/categories/${encodeURIComponent(category)}/neighborhoods`);
  let areas = found.neighborhoods;

  if (neighborhood) {
    areas = areas.filter((area) => area.slug === neighborhood);
    if (areas.length === 0) {
      const slugs = found.neighborhoods.map((area) => area.slug).join(', ');
      throw new Error(
        `No "${category}" spots found in "${neighborhood}". Neighborhoods with this category: ${slugs}`
      );
    }
  }

  // 2. Load the spots of each neighborhood and keep the ones in this category.
  // Compare with the slug from the API, not the input: MySQL ignores upper and
  // lower case, so "Luxury" also finds the category "luxury".
  const pages = await Promise.all(
    areas.map((area) => getJson(`/neighborhoods/${encodeURIComponent(area.slug)}`))
  );
  return pages.flatMap((page) =>
    page.spots
      .filter((spot) => spot.category_slug === found.category.slug)
      .map((spot) => ({
        id: spot.id,
        name: spot.name,
        neighborhood: page.neighborhood.slug,
        short_description: spot.short_description,
        budget: spot.budget_text,
      }))
  );
}

function createServer() {
  const server = new McpServer({ name: 'tokyo-guide', version: '1.0.0' });
  const annotations = { readOnlyHint: true };

  server.registerTool(
    'list_categories',
    {
      description: 'List the interest categories of the Tokyo Travel Guide, with their slugs.',
      inputSchema: z.object({}),
      annotations,
    },
    () => answer(() => getJson('/categories'))
  );

  server.registerTool(
    'find_spots',
    {
      description:
        'Find spots in one category, in all of Tokyo or in one neighborhood. Returns spot ids for get_spot.',
      inputSchema: z.object({
        category: z.string().min(1).describe('Category slug from list_categories'),
        // " Asakusa " becomes "asakusa", like the slugs in the API
        neighborhood: z
          .string()
          .trim()
          .toLowerCase()
          .min(1)
          .optional()
          .describe('Neighborhood slug, e.g. asakusa'),
      }),
      annotations,
    },
    ({ category, neighborhood }) => answer(() => findSpots(category, neighborhood))
  );

  server.registerTool(
    'get_spot',
    {
      description:
        'Get all details of one spot: address, nearest station, opening hours, best time to visit and budget.',
      inputSchema: z.object({
        id: z.number().int().positive().describe('Spot id from find_spots'),
      }),
      annotations,
    },
    ({ id }) => answer(() => getJson(`/spots/${id}`))
  );

  return server;
}

serveStdio(createServer, { onerror: (err) => console.error('MCP server error:', err) });
console.error('Tokyo Guide MCP server is running');
