# Pipeline DevSecOps con GitHub Actions

Este repositorio demuestra un pipeline CI/CD que integra pruebas, calidad y seguridad como puertas obligatorias antes del despliegue. El workflow se ejecuta en cada `push` o `pull_request` hacia `main`, y también puede iniciarse manualmente.

## Controles implementados

- **Tests:** ejecuta la suite de Jest.
- **Security:** ejecuta `npm audit --audit-level=high`, construye la imagen Docker y la analiza con Trivy. El job falla ante vulnerabilidades HIGH o CRITICAL con corrección disponible.
- **Quality:** ejecuta ESLint, genera el reporte de cobertura y exige al menos 70 % global en statements, branches, functions y lines.
- **Deploy:** usa `needs: [tests, security, quality]`; solo se habilita en un `push` a `main` cuando los tres jobs terminan correctamente.

## Diagrama del pipeline

```mermaid
flowchart LR
    A[Push o pull request] --> T[Tests: Jest]
    A --> S[Security: npm audit + Docker + Trivy]
    A --> Q[Quality: ESLint + cobertura >= 70%]
    T --> D{Todos pasan}
    S --> D
    Q --> D
    D -->|Sí, push a main| P[Deploy]
    D -->|No| B[Despliegue bloqueado]
```

## Evidencia de ejecución

### Ejecución fallida: despliegue bloqueado

La [ejecución fallida #2](https://github.com/LeandriArt/devsecops-pipeline-demo/actions/runs/50125892397) demuestra la puerta de seguridad: Trivy detectó vulnerabilidades HIGH corregibles en `node-tar`, incluido en la imagen oficial de Node. **Security** falló y **Deploy** quedó omitido/bloqueado por `needs`, aunque **Tests** y **Quality** pasaron.

![Ejecución fallida que bloquea el despliegue](docs/evidence/failed-run.png)

### Ejecución exitosa

Después de sustituir la imagen de ejecución por Distroless para reducir la superficie de ataque, la [ejecución exitosa #3](https://github.com/LeandriArt/devsecops-pipeline-demo/actions/runs/50126309172) muestra **Tests**, **Security** y **Quality** aprobados; entonces **Deploy** se ejecuta.

![Ejecución exitosa del pipeline](docs/evidence/successful-run.png)

## Ejecución local

```bash
npm ci
npm test
npm run lint
npm run test:coverage
docker build -t devsecops-pipeline-demo:local .
```

## Reflexión sobre DevSecOps

DevSecOps convierte la seguridad en una responsabilidad continua del equipo y no en una revisión tardía antes de publicar. Integrar controles en el mismo pipeline que compila y prueba el software reduce la distancia entre descubrir un riesgo y corregirlo. En este ejercicio, `npm audit` revisa el riesgo conocido en las dependencias, mientras Trivy inspecciona la imagen que realmente se desplegaría. Son perspectivas complementarias: una mira el ecosistema de paquetes de la aplicación y la otra incluye el sistema operativo y las capas del contenedor.

La calidad también funciona como un control de seguridad. ESLint detecta errores y patrones problemáticos de forma temprana, y la cobertura mínima obliga a mantener una red de pruebas suficiente para cambiar el código con confianza. El 70 % no garantiza ausencia de defectos, pero establece una base medible. Debe complementarse con pruebas relevantes, revisión humana, gestión de secretos y actualización frecuente de dependencias.

El elemento central del diseño es la puerta de despliegue. La declaración `needs: [tests, security, quality]` expresa una política técnica verificable: ningún cambio llega a producción si falla una de las tres dimensiones. Esto evita que la presión por entregar convierta un hallazgo en una excepción silenciosa. Además, una ejecución fallida deja evidencia trazable de qué control bloqueó la promoción. Así, cada control deja de ser un obstáculo externo y se convierte en una guía para entregar valor con menor riesgo.

También hay límites. Los escáneres pueden producir falsos positivos o no detectar vulnerabilidades nuevas; por eso los umbrales deben revisarse, las excepciones deben caducar y los resultados deben tener responsables. DevSecOps no consiste en añadir herramientas aisladas, sino en crear retroalimentación rápida, automatizada y comprensible. Cuando el pipeline ofrece señales claras y repetibles, seguridad, desarrollo y operaciones pueden compartir criterios de aceptación, responder antes y mejorar el sistema de manera continua.

## Enlaces de entrega

- Repositorio: https://github.com/LeandriArt/devsecops-pipeline-demo
- Ejecución exitosa de Actions: https://github.com/LeandriArt/devsecops-pipeline-demo/actions/runs/50126309172
- Ejecución fallida de Actions: https://github.com/LeandriArt/devsecops-pipeline-demo/actions/runs/50125892397
