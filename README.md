# Lista de la compra / Menú

App web instalable que funciona sin conexión y sincroniza las listas entre dos móviles.

## Dónde está cada cosa

- **Alimentos, recetas, menús y precios**: en el artefacto privado de Claude. Se cambian allí y se publican aquí cifrados con `tools/preparar.mjs` y el código público de `data/codigo-publico.txt`.
- **Listas** (por comprar, en casa, favoritos, productos propios): en Firebase Realtime Database, cifradas de extremo a extremo. Las del artefacto antiguo solo se copiaron la primera vez.
- La dirección de la base de datos viaja dentro del archivo cifrado. No escribirla en el repositorio.
- **Widget del iPhone**: un artefacto de Claude con un + que abre `?c=<ciudad>#anadir`. iOS lo abre en Safari, no en la app instalada, así que la clave se pega allí una vez.
- Nunca subir recetas ni listas sin cifrar.

## Actualizar los precios

Se hace cada dos semanas. Cada alimento del artefacto lleva en `m` su ID de Mercadona; los que no lo tienen (pescado al peso o artículos retirados) se cambian a mano.

1. Descargar la página del artefacto y ejecutar `node tools/precios.mjs pagina.html nueva.html`.
2. Publicar `nueva.html` en el artefacto.
3. Cifrarla aquí con `tools/preparar.mjs`, con `-` en lugar de las listas. No hace falta subir la versión: los móviles leen `data/datos.json` cada vez que se abre la app.

## Publicar una versión nueva de la app

Subir el número en `VERSION` (`app.js`) y en `V` (`sw.js`): sin eso, los móviles siguen con la versión guardada.
