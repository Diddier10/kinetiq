# KINETIQ — Decisiones de uso responsable

## Alcance actual

Esta entrega es una maqueta frontend. No hay API, modelo de IA, almacenamiento remoto ni historial persistente. Las consultas se procesan localmente en el navegador, se anonimizan antes de la simulación y no se envían a un servidor. La respuesta y la fuente de la conversación inicial son ilustrativas.

## Lista de decisiones aplicadas

| Principio | Regla aplicada | Evidencia |
|---|---|---|
| Minimización y privacidad | No se solicitan datos personales para una consulta general. | Formulario con aviso de privacidad. |
| Ocultar correo | Reemplazar patrones de correo por [correo]. | js/responsible-use.js, hidePersonalData(). |
| Ocultar celular colombiano | Reemplazar diez dígitos que comiencen por 3 por [celular]. | hidePersonalData(). |
| Ocultar documentos | Reemplazar secuencias completas de 6 a 10 dígitos por [documento]. | hidePersonalData(). |
| Conservar números cortos | No modificar secuencias de menos de seis dígitos. | Patrón de 6 a 10 dígitos. |
| Orden de anonimización | Correo, celular y finalmente documento. | hidePersonalData(). |
| Temas de alto impacto | Buscar palabras clave completas, sin distinguir mayúsculas ni tildes. | isHighImpact(). |
| Derivación humana | Mostrar aviso cuando se detecta una palabra de alto impacto. | #high-impact-notice en index.html. |
| Explicabilidad | Indicar cantidad y nombres de las fuentes configuradas. | buildSourcesNotice(). |
| Sin fuentes | Advertir cuando la lista está vacía o no contiene nombres válidos. | Rama sin fuentes de buildSourcesNotice(). |
| Divulgación de IA | Identificar la respuesta de ejemplo como contenido generado por IA. | Conversación de ejemplo en index.html. |
| Consentimiento | No se envían datos ni se graban conversaciones en esta maqueta. Antes de integrar un proveedor externo se deberá informar el tratamiento y obtener el consentimiento aplicable. | Alcance de esta entrega y este documento. |
| No decidir en alto impacto | KINETIQ informa y deriva; no diagnostica, prescribe ni decide. | Aviso de límites y sección de contacto humano. |

## Pruebas de aceptación

| Entrada / escenario | Resultado esperado |
|---|---|
| Mi correo es ana.perez@gmail.com | Mi correo es [correo] |
| Mi celular es 3001234567 | Mi celular es [celular] |
| Mi documento es 1234567890 | Mi documento es [documento] |
| Tengo 20 años y entreno 2 días | Se conserva sin cambios. |
| Tengo dolor muscular | Se detecta tema de alto impacto. |
| Necesito un medicamento | Se detecta tema de alto impacto. |
| Voy a sacar una foto | Coincide con la palabra exacta sacar; se deriva de forma preventiva. Puede ser un falso positivo. |
| Lista con Academy of Nutrition and Dietetics | Se informa una fuente y se nombra. |
| Lista vacía | Se advierte que no hay fuentes verificables. |

## Limitaciones y riesgos pendientes

1. La anonimización por expresiones regulares no reconoce todos los datos identificables. Puede dejar pasar formatos no contemplados y ocultar números que no sean documentos.
2. La detección por palabras clave es conservadora: puede producir falsos positivos y falsos negativos. No comprende el contexto ni equivale a una evaluación profesional.
3. La fuente inicial es ilustrativa; una futura respuesta debe construir la lista con las fuentes realmente recuperadas para esa consulta.
4. Antes de cualquier llamada externa, el backend debe repetir y validar la minimización; no debe confiar exclusivamente en controles del navegador.
5. Antes de guardar conversaciones, se deberá definir finalidad, base legal, acceso, retención, seguridad, mecanismo de consulta/eliminación y consentimiento cuando corresponda.
6. La implementación técnica no certifica por sí sola el cumplimiento de la Ley 1581 de 2012 ni sustituye una revisión jurídica.

## Próximos controles antes de producción

- Definir proveedor, datos enviados y ubicación/procesamiento de datos.
- Añadir aviso de privacidad y consentimiento explícito cuando aplique.
- Definir política de retención y eliminación.
- Registrar fuentes reales y trazables por respuesta.
- Evaluar la detección con casos positivos, negativos y expresiones alternativas.
- Revisar con un profesional los flujos de derivación relacionados con salud.
