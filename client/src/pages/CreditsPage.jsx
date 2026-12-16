import { photoCredits } from '../photoCredits.js';

export default function CreditsPage() {
  return (
    <section>
      <h1>Photo credits</h1>
      <p className="lead">
        All photos are from Wikimedia Commons. They were resized for this site, and some are shown
        cropped. Thank you to everyone who shared them.
      </p>
      <div className="table-scroll">
        <table className="credits">
          <thead>
            <tr>
              <th scope="col">Place</th>
              <th scope="col">Photo</th>
              <th scope="col">Author</th>
              <th scope="col">License</th>
            </tr>
          </thead>
          <tbody>
            {photoCredits.map((credit) => (
              <tr key={credit.place}>
                <th scope="row">{credit.place}</th>
                <td>
                  <a href={credit.photoUrl}>{credit.title}</a>
                </td>
                <td>{credit.author}</td>
                <td>
                  <a href={credit.licenseUrl}>{credit.license}</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
