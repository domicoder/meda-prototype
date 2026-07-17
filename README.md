# Mentorías UNICDA — MEDA

Prototipo funcional de alta fidelidad de **MEDA** (*Mentorías Estudiantiles de Apoyo Académico*).

SPA estática con HTML5, CSS3 y JavaScript vanilla (sin frameworks ni dependencias). Pensado para evaluación académica de Ingeniería de Usabilidad, UX/UI y accesibilidad WCAG 2.2 AA.

## Ejecutar en local

Abrir `index.html` en el navegador, o servir la carpeta:

```bash
python3 -m http.server 8080
```

Luego visita `http://localhost:8080/#/acceso`.

## Demo

En la pantalla de acceso:

1. Pulsa **Acceder con cuenta institucional EVA**
2. Elige **Entrar como aprendiz** o **Entrar como mentor**

Los datos son ficticios y anónimos. El estado se guarda en `localStorage`; puedes restablecerlo desde **Perfil**.

## Despliegue en Vercel

El proyecto es estático. En Vercel:

| Ajuste | Valor |
|--------|--------|
| Framework Preset | Other |
| Build Command | *(vacío)* |
| Output Directory | `.` |
| Install Command | *(vacío)* |

Con [Vercel CLI](https://vercel.com/docs/cli):

```bash
npx vercel
```

Para producción:

```bash
npx vercel --prod
```

El archivo `vercel.json` incluye rewrites hacia `index.html` y cabeceras básicas de seguridad.

## Estructura

```
/
├── index.html
├── vercel.json
├── css/
├── js/
│   └── pages/
└── assets/
```

## Licencia

Prototipo académico — UNICDA.
