import { Link } from "react-router-dom";

export default function TerminalInicio({ projects = [] }) {
  return (
    <section className="terminal-home" aria-label="Portafolio de Kevin en interfaz terminal">
      <section className="terminal-panel terminal-about" aria-labelledby="terminal-profile-heading">
        <header className="terminal-panel-heading">
          <h1 id="terminal-profile-heading">01. PROFILE_INIT()</h1>
          <Link to="/sobre-mi">/sobre-mi</Link>
        </header>
        <div className="terminal-output" aria-label="Resumen del perfil">
          <p><span aria-hidden="true">&gt;</span> Perfil profesional cargado</p>
          <p><span aria-hidden="true">&gt;</span> Ubicación: Madrid · Remoto · Híbrido</p>
          <p><span aria-hidden="true">&gt;</span> Stack: React · TypeScript · .NET · SQL Server</p>
        </div>
        <p className="terminal-intro">
          Soy desarrollador web y creo aplicaciones útiles con tecnologías frontend y backend.
          Me interesa especialmente el desarrollo de software, la IA y los datos.
        </p>
        <div className="terminal-facts">
          <div><strong>Formación</strong><span>Desarrollo de Aplicaciones Web</span></div>
          <div><strong>Disponibilidad</strong><span>Abierto a nuevas oportunidades</span></div>
        </div>
      </section>

      <section className="terminal-panel terminal-projects" aria-labelledby="terminal-projects-heading">
        <header className="terminal-panel-heading">
          <h2 id="terminal-projects-heading">02. PROJECT_INDEX()</h2>
          <Link to="/proyectos">/proyectos</Link>
        </header>
        <div className="terminal-project-grid">
          {projects.map((project, index) => (
            <article className="terminal-project-card" key={project.slug}>
              <div className="terminal-project-heading">
                <span>0{index + 1} / PROYECTO</span>
                <span aria-hidden="true">{project.tecnologias[0] ?? "WEB"}</span>
              </div>
              <h3>{project.nombre}</h3>
              <p>{project.resumen}</p>
              <ul aria-label={`Tecnologías de ${project.nombre}`}>
                {project.tecnologias.slice(0, 4).map((technology) => <li key={technology}>{technology}</li>)}
              </ul>
              <div className="terminal-project-actions">
                <Link to={`/proyectos/${project.slug}`}>[ abrir proyecto ]</Link>
                {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer">[ demo ]</a>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
