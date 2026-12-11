[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextVote — Recopilación de información grupal y decisiones colectivas

> Este repositorio privado deriva de la especificación del marco. La implementación, la publicación y la preparación operativa requieren revisión independiente. Se conservan el material y el historial originales.
>
> [Especificación de origen](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVote/README.md) · [Planificación y análisis](https://github.com/human-centered-computing/nextroadmap/tree/main/NextVote)

> Estándar de localización: el inglés es canónico, predeterminado y de respaldo; el alemán, el turco y el árabe son traducciones obligatorias seleccionables. Pueden mantenerse los demás idiomas existentes. [Política de HCC](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design).

## Dependencias del repositorio y los módulos

- **Repositorio independiente del producto:** [NextVote](https://github.com/human-centered-computing/nextvote)
- [Catálogo de repositorios del marco](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.md)

**Módulos y repositorios relacionados (referencias de diseño, no prueba de integración en tiempo de ejecución):**

- [NextID](https://github.com/human-centered-computing/nextid) · [Especificación del marco](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.md)
- [NextRole](https://github.com/human-centered-computing/nextrole) · [Especificación del marco](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextRole/README.md)
- [NextResult](https://github.com/human-centered-computing/nextresult) · [Especificación del marco](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md)
- [NextForm](https://github.com/human-centered-computing/nextform) · [Especificación del marco](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextForm/README.md)

## Propósito

NextVote es la aplicación propuesta de NextLife para recopilar **información estructurada de un grupo definido** y, cuando corresponda, **recibir votos o decisiones autorizadas de personas o grupos con derecho a participar**. Distingue dos modos:

1. **Información grupal / consulta:** recopila inquietudes comunes, encuestas, evaluaciones de necesidades, experiencias y percepciones colectivas de una población o participantes seleccionados. Las respuestas pueden orientar mejoras de servicio y evaluación centrada en las personas. Una encuesta **no** es automáticamente vinculante.
2. **Votación / decisión:** presenta una pregunta y opciones a personas o grupos habilitados legalmente, con reglas sobre elegibilidad, alcance, procedimiento, secreto, cuórum, efecto vinculante, verificación y recurso. Una votación en línea, por sí sola, no delega potestades institucionales.

## Relación con NextVoice y NextResult

| Entrada o resultado | Responsable propuesto |
| --- | --- |
| Una persona comunica una preocupación, solución o medición de impacto personal | [NextVoice](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVoice/README.md) |
| Encuesta coordinada de una población designada | **NextVote — modo de información** |
| Integrantes elegibles expresan una preferencia o decisión formal o consultiva | **NextVote — modo de decisión** |
| Combinar evidencia individual y colectiva idónea y lícita con registros de implementación para evaluar efectos reales en la vida de las personas | [NextResult](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md) |

NextVote puede reunir mediciones grupales **antes y después** de una intervención. Documenta población, método de selección, falta de respuesta, versión del cuestionario, periodo, distribución y sesgos. **No consideres representativo un grupo de conveniencia sin evidencia.**

## Datos, legislación y garantías

Los modos tienen **reglas de acceso diferentes**: las encuestas pueden ser confidenciales o seudónimas según su fin legítimo. Cuando rige el secreto del voto, las opciones no deben vincularse a aportaciones identificables de NextVoice ni publicarse de forma que revelen preferencias individuales. Separa la verificación de elegibilidad de los datos secretos cuando proceda.

Campos propuestos: `event_id`, `mode` (consulta, información o voto vinculante o no), preguntas y versión, población definida y autoridad de elegibilidad, acceso, consentimiento y base jurídica, apertura y cierre, recuento y verificación, límites de participación, objeciones, restricciones de publicación y referencias al resultado.

La IA puede ayudar a mejorar la accesibilidad del lenguaje, los resúmenes agregados, la revisión de anomalías y las preguntas. **Las autoridades humanas definen preguntas, aprueban reglas y verifican resultados**. La IA no selecciona votantes ni toma autónomamente decisiones institucionales vinculantes.

## Arquitectura y estado actual

Aquí corresponden las interfaces e integraciones de la aplicación. Los componentes Core de código abierto compartidos deben tener versiones independientes y referenciarse desde el [Catálogo Core](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md).

El repositorio personal NextLife contiene un espacio NextVote existente para revisión posterior. **No se ha copiado su código y los modos nuevos son requisitos propuestos, no funcionalidades verificadas.** Antes de migrar, revisa dependencias, derechos, licencias, privacidad y secretos. [Aplicación NextVote existente](https://github.com/muratdelen/NextLife/tree/main/apps/NextVote).

[Algoritmo de evidencia de NextResult](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/EVALUATION_ALGORITHM.md) · [Gobernanza participativa de NextAgora](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextAgora/discussions/participatory-governance/README.md)
