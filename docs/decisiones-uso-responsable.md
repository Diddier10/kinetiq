# KINETIQ — Decisiones de uso responsable

Esta lista documenta reglas concretas aplicadas a la maqueta. Actualmente se ejecutan en el navegador; no existe una API conectada ni se almacenan consultas en un servidor.

| Principio | Decisión aplicada | Evidencia en el proyecto |
|---|---|---|
| Minimización y privacidad | Antes de procesar una consulta, se ocultan correos, celulares colombianos y secuencias de 6 a 10 dígitos que podrían ser documentos. | `js/responsible-use.js`, función `hidePersonalData()`. |
| Orden de anonimización | Se oculta primero el correo, después el celular y finalmente el documento, para evitar que el patrón de documento afecte el celular. | `hidePersonalData()`. |
| Números cortos | Las secuencias de menos de 6 dígitos no se reemplazan por el patrón de documentos. | Expresión regular `/\b\d{6,10}\b/g`. |
| Alto impacto | Se buscan términos relacionados con salud, medicamentos y decisiones sensibles. Si se detectan, se muestra un aviso y se deriva a una persona. | `isHighImpact()` y `#high-impact-notice` en `index.html`. |
| Explicabilidad | La maqueta nombra la fuente de ejemplo y genera un aviso con el número y los nombres de las fuentes disponibles. | `buildSourcesNotice()` y `#source-transparency`. |
| Ausencia de fuentes | Si no hay fuentes, se muestra una advertencia explícita y no se presenta la respuesta como verificada. | Rama `fuentes.length === 0` en `buildSourcesNotice()`. |
| Divulgación de IA | La conversación de ejemplo identifica el contenido como generado por IA y recomienda verificarlo. | Aviso visible en la respuesta de ejemplo de `index.html`. |
| Consentimiento y almacenamiento | La maqueta no graba ni guarda conversaciones. Antes de integrar servicios externos se deberá informar qué datos se envían, para qué y qué se conserva, y obtener el consentimiento correspondiente. | Alcance actual descrito en este documento y en `README.md`. |
| Alto impacto: no decidir | KINETIQ ofrece orientación informativa y deriva; no diagnostica, prescribe ni toma decisiones por el usuario. | Aviso de derivación en `#high-impact-notice` y sección `#human-help`. |

## Pruebas manuales sugeridas

1. `Mi correo es ana.perez@gmail.com` → `Mi correo es [correo]`.
2. `Mi celular es 3001234567` → `Mi celular es [celular]`.
3. `Mi documento es 1234567890` → `Mi documento es [documento]`.
4. `Tengo 20 años y entreno 2 días` → permanece igual.
5. `Tengo dolor y tomo un medicamento` → se activa la derivación humana.
6. Una lista con `Academy of Nutrition and Dietetics` → informa que utiliza una fuente y la nombra.
7. Una lista vacía → advierte que no hay fuentes verificables.

## Límites actuales

- La detección de alto impacto es una regla simple por palabras clave; puede no reconocer todos los casos ni comprender el contexto.
- La anonimización por expresiones regulares no garantiza eliminar toda información identificable. No se deben solicitar datos sensibles innecesarios.
- La fuente mostrada es ilustrativa. En una versión conectada, el aviso debe construirse con las fuentes realmente recuperadas para cada respuesta.
- Antes de enviar datos a una API, la anonimización debe ejecutarse en el flujo real de envío y debe revisarse qué información requiere el proveedor.
- La implementación es una medida técnica inicial, no una certificación de cumplimiento legal. El tratamiento de datos debe revisarse conforme a la Ley 1581 de 2012 y las obligaciones aplicables en Colombia.
