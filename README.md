# Lista de la compra / Menú

App web instalable que funciona sin conexión y sincroniza las listas entre dos móviles.

## Dónde está cada cosa

- **Alimentos, recetas, menús y precios**: en el artefacto privado de Claude. Se cambian allí y se publican aquí cifrados con `tools/preparar.mjs` y el código público de `data/codigo-publico.txt`.
- **Listas** (por comprar, en casa, favoritos, productos propios): en Firebase Realtime Database, cifradas de extremo a extremo. Las del artefacto antiguo solo se copiaron la primera vez.
- La dirección de la base de datos viaja dentro del archivo cifrado. No escribirla en el repositorio.
- Nunca subir recetas ni listas sin cifrar.

## Publicar una versión nueva de la app

Subir el número en `VERSION` (`app.js`) y en `V` (`sw.js`): sin eso, los móviles siguen con la versión guardada.
