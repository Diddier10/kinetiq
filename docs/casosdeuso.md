# Casos de uso — KINETIQ

## 1. Propósito

KINETIQ es un asistente de orientación educativa sobre nutrición deportiva. Ayuda a explorar preguntas generales sobre alimentación, hidratación y recuperación, mostrando fuentes cuando están disponibles y reconociendo sus límites.

La maqueta no sustituye a un nutricionista, médico u otro profesional. No diagnostica, prescribe ni toma decisiones por el usuario.

## 2. Actores

- **Usuario:** persona que consulta información general de nutrición deportiva.
- **KINETIQ:** interfaz conversacional que presenta orientación demostrativa, estados y avisos de responsabilidad.
- **Profesional / coach:** persona a quien se deriva al usuario cuando la consulta requiere valoración humana.
- **Proveedor de IA (futuro):** servicio externo que podrá procesar consultas únicamente después de definir información, minimización, consentimiento y controles de privacidad.

## 3. Casos de uso principales

### CU-01 — Consultar sobre nutrición deportiva

**Actor principal:** Usuario.

**Precondición:** La página está cargada.

**Flujo principal:**
1. El usuario escribe una pregunta general.
2. KINETIQ revisa localmente la consulta para ocultar correos, celulares colombianos y secuencias de 6 a 10 dígitos.
3. KINETIQ evalúa si la pregunta contiene términos asociados a temas de alto impacto.
4. La interfaz muestra el estado de carga.
5. En la maqueta actual, después de la espera se presenta un error honesto porque no existe una API conectada.

**Postcondición:** La consulta anonimizada permanece solo en la memoria de la página para permitir el reintento; no se envía ni almacena en un servidor.

### CU-02 — Consultar una respuesta de ejemplo y verificar su fuente

**Actor principal:** Usuario.

**Flujo principal:**
1. El usuario visualiza la conversación demostrativa.
2. KINETIQ muestra una respuesta identificada como ejemplo generado por IA.
3. Se presenta el nombre de la fuente ilustrativa y un enlace al recurso original.
4. La interfaz informa la cantidad y el nombre de las fuentes configuradas para el ejemplo.

**Excepción:** Si la lista de fuentes está vacía, KINETIQ advierte que no hay fuentes verificables y que la información no debe tratarse como recomendación confirmada.

### CU-03 — Detectar una consulta delicada y derivar a una persona

**Actor principal:** Usuario.

**Flujo principal:**
1. El usuario escribe una consulta.
2. KINETIQ busca palabras clave relacionadas con salud, medicamentos y otros temas sensibles.
3. Si detecta una coincidencia, muestra un aviso de orientación humana.
4. El aviso aclara que KINETIQ no diagnostica ni prescribe.
5. El usuario puede dirigirse al canal de contacto humano.

**Excepción:** La detección por palabras clave puede producir falsos positivos o no reconocer expresiones no contempladas. No es un diagnóstico ni una clasificación clínica.

### CU-04 — Reintentar una consulta

**Actor principal:** Usuario.

**Flujo principal:**
1. Después de un error, el usuario selecciona «Intentar de nuevo».
2. KINETIQ vuelve a mostrar el estado de carga.
3. En la maqueta actual se repite el error simulado.

### CU-05 — Iniciar una consulta desde una sugerencia

**Actor principal:** Usuario.

**Flujo principal:**
1. El usuario selecciona una sugerencia de nutrición pre-entreno, hidratación o recuperación.
2. KINETIQ coloca el texto sugerido en el campo de consulta.
3. El usuario puede editarlo antes de enviarlo.

### CU-06 — Contactar a una persona

**Actor principal:** Usuario.

**Flujo principal:**
1. El usuario identifica que necesita acompañamiento profesional o desea atención humana.
2. Selecciona el enlace de contacto.
3. La página abre el cliente de correo con un destinatario provisional.

**Nota:** orientacion@ejemplo.com es un marcador temporal y debe reemplazarse por una dirección autorizada antes de la publicación.

## 4. Reglas de negocio y responsabilidad

- No solicitar datos personales que no sean necesarios.
- Ocultar patrones reconocibles de correo, celular colombiano y documentos antes de cualquier futura llamada a un modelo.
- No conservar la consulta original cuando se pueda trabajar con la versión anonimizada.
- Mostrar cuándo un contenido es generado por IA.
- Nombrar las fuentes y advertir cuando no existan fuentes verificables.
- Detectar temas de alto impacto y ofrecer derivación humana.
- No emitir diagnósticos, prescripciones ni decisiones de alto impacto.
- Antes de integrar servicios externos, informar finalidad, datos enviados, conservación y obtener el consentimiento aplicable.
- Revisar el tratamiento de datos conforme a la Ley 1581 de 2012 y las normas aplicables en Colombia.

## 5. Fuera del alcance de esta maqueta

- Respuestas generadas en tiempo real por un modelo.
- Recuperación automática de documentos o fuentes.
- Historial persistente de conversaciones.
- Registro de usuarios.
- Diagnóstico, prescripción o recomendación clínica personalizada.
- Almacenamiento de datos personales o grabaciones.
