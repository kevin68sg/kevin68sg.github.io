# Agente del portafolio

El agente genera propuestas semanales de diseño y procesa solicitudes de contenido desde GitHub. Todos los cambios abren un PR en borrador; la web solo se actualiza al combinarlo en `main`, usando el despliegue existente de GitHub Pages.

## Diseños semanales

Cada lunes a las 09:00 UTC, GitHub Actions propone un estilo inspirado en las cinco referencias: **Bento suave**, **Terminal**, **Dashboard de desarrollador**, **Neón de código** y **Escena 3D orbital en WebGL**. Cambian la composición y el lenguaje visual, no solo el color. La secuencia avanza una opción cada semana y vuelve a empezar después del quinto estilo. El flujo `Propuesta semanal de diseño` también se puede iniciar manualmente desde **Actions**.

## Añadir, quitar o reordenar proyectos

En GitHub, abre **Issues → Cambiar contenido del portafolio**, completa el formulario y envíalo. El flujo valida la solicitud y abre un PR en borrador. Para quitar, usa el slug existente. Para reordenar, incluye todos los slugs actuales una vez y separados por comas. Si GitHub Actions está desactivado o el repositorio no permite crear PRs con `GITHUB_TOKEN`, habilita **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**.

Los slugs actuales son `cognopeoplehub` y `asignaciones-fp`. El slug de un proyecto nuevo puede dejarse vacío para generarlo a partir del nombre.

## Privacidad y límites

La automatización no publica directamente ni inventa datos del proyecto. Los PRs de contenido solo modifican `src/datos/proyectos.json`; el semanal cambia la variante visual activa. El formulario no sube imágenes: las capturas se pueden añadir después en `public/capturas/` y asociar en el JSON.

## Código del agente

- [Script principal](scripts/portfolio-agent.js)
- [Tarea de diseño semanal](.github/workflows/agent-weekly.yml)
- [Flujo de solicitudes de proyectos](.github/workflows/agent-request.yml)
- [Formulario de cambio de contenido](.github/ISSUE_TEMPLATE/cambio-portafolio.yml)
