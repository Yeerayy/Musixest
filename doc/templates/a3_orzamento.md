# Planificación

A planificación estratéxica de Musixest busca asegurar a entrega dun *MVP* (Produto Mínimo Viable) funcional, dockerizado e seguro antes da data final de defensa.

## Recursos

Identificamos os seguintes recursos esenciais para o desenvolvemento da aplicación e o cumprimento dos RA (resultados de aprendizaxe):

### Recursos Humanos

- **Desenvolvemento Full-stack e Experto en Dominio:** Único responsable do ciclo de vida do software. A miña experiencia como docente permite deseñar un sistema especializado que supera as solucións xenéricas do mercado.

### Recursos Materiais

- **Posto de traballo:** Equipo informático valorado en 750,00 € e mobiliario de oficina de 150,00 €.
- **Servidor de Produción:** *VPS* (Servidor Privado Virtual) con sistema operativo `Linux` (Ubuntu/Debian) e un mínimo de 4GB de RAM (Memoria de Acceso Aleatorio) para soportar a carga dos contedores de `Docker` de uns 15€-20€ ao mes.
- **Almacenamento de Obxectos (S3):** Servizo `Seaweedfs` para desacoplar os ficheiros multimedia da lóxica do servidor e protexer o *Copyright*.

### Recursos Software

- **Stack Tecnolóxico:** O Backend constrúese con `Python` e DRF (`Django REST Framework`). O Frontend desenvólvese en `Angular` (SPA - Single Page Application) con `Tailwind CSS`.
- **Persistencia e Control:** Emprego `PostgreSQL` como base de datos relacional e `GitLab` para a xestión do *Issue Board* (Taboleiro de Incidencias) e o control de versións.

## Cronograma

O proxecto estrutúrase en fases incrementais seguindo o calendario oficial do IES San Clemente para o período de marzo a xuño de 2026.

![Cronograma Musixest](../img/Cronograma.png)

## Orzamento

Este orzamento cuantifica o valor económico da actividade de desenvolvemento ata a data da defensa.

## Gastos de Desenvolvemento

| Partida Orzamentaria      | Descrición                                      | Importe     |
| ------------------------- | ----------------------------------------------- | ----------- |
| Recursos Humanos          | Valoración do tempo                             | 1.680,00 €  |
| Investimento en Hardware  | Equipo informático e periféricos                | 750,00 €    |
| Mobiliario e Ergonomía    | Posto de traballo e cadeira                     | 150,00 €    |
| Subministros (3 meses)    | Luz, auga e conexión a Internet                 | 70,00 €     |
| Infraestrutura e Dominios | Aloxamento VPS e rexistro de musixest.net       | 60,00 €     |
| Seguridade Social         | Estimación teórica (Tarifa plana 80€ x 3 meses) | 240,00 €    |
| Asesoría e Material       | Xestoría técnica e material de oficina          | 40,00 €     |
| **TOTAL**                 |                                                 | **2.990 €** |

### Desglose

- **Recursos Humanos:** (20€/hora x 84 horas) 1.680,00 €.
- **Investimento en Hardware:** 750,00 €.
- **Mobiliario e Ergonomía:** 150,00 €.
- **Subministros (3 meses):** ((10€ + 10€ + 3,33€) * 3) 70,00 €.
- **Infraestrutura e Dominios:** (20€ x 3 meses) 60,00 €.
- **Seguridade Social (Autónomo):** (Tarifa plana de 80€ x 3 meses) 240,00 €.
- **Asesoría (por *copyright*, venta do *SaaS*, etc.) e Material:** (30€ + 10€) 40,00 €.

***TOTAL INVESTIMENTOS E GASTOS: 2.990,00 €.***

## Financiamento

Para cumprir co requisito de viabilidade económica sen endebedamento externo, o proxecto finánciase integramente mediante capital propio.

- **Achega de Bens:** Equipos informáticos e mobiliario que xa forman parte do meu patrimonio persoal e que se afectan exclusivamente ao proxecto (900,00 €).
- **Achega de Capital Intelectual:** Valoración do tempo de desenvolvemento (recursos humanos) que asumo como promotor sen coste monetario directo para o proxecto (1.680,00 €).
- **Achegas Propias:** Capital destinado a cubrir os gastos operativos directos (Luz, Internet, VPS, etc.) durante o período de execución (410,00 €).

***TOTAL FINANCIAMENTO: 2.990,00 €***
