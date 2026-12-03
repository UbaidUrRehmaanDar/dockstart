function AboutUsPage() {
  return (
    <div className="col-10 col-md-8 col-lg-7 text-center">
      <h2 className="mb-3">About Dockstart</h2>
      <p className="mb-5">
        Dockstart is an open-source, Docker-first full-stack starter template.
        It combines a React client, an Express API, and a PostgreSQL database so
        you can start building features instead of wiring infrastructure. The
        small post board is the demo feature: it proves the whole stack is
        connected and that data survives container restarts.
      </p>

      <h2 className="mb-3">Make it yours</h2>
      <div className="row text-start">
        <div className="col-lg-4">
          <h3>1. Rebrand</h3>
          <p>
            Change the app name in <code>frontend/src/App.jsx</code> and{" "}
            <code>frontend/index.html</code>, then update the colors in{" "}
            <code>frontend/src/index.css</code>.
          </p>
        </div>
        <div className="col-lg-4">
          <h3>2. Add a model</h3>
          <p>
            Create a <code>*.model.js</code> file in <code>backend/models</code>
            . Dockstart loads it automatically and creates the table on startup.
          </p>
        </div>
        <div className="col-lg-4">
          <h3>3. Add routes and pages</h3>
          <p>
            Mount a controller in <code>backend/controllers/index.js</code> and
            add a React route in <code>frontend/src/App.jsx</code>.
          </p>
        </div>
      </div>

      <p className="mt-4 mb-0 text-muted">
        Based on the CUNYTechPrep project-starter template. See the README and
        NOTICE files in the repository for details.
      </p>
    </div>
  );
}

export default AboutUsPage;
