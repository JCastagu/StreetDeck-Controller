Se ejecuta el Spring Boot de esta manera:
./mvnw spring-boot:run
o mvn spring-boot:run

si no abre usar:
$env:SERVER_PORT="8081"
mvn spring-boot:run
$

Abrir Swagger en el navegador:
http://localhost:8080/swagger-ui.html

Petición 1: Filtrar por categoría (GET)
Método: Selecciona GET en el menú desplegable.
URL: http://localhost:8080/api/productos?categoria=tablas
Headers: No requiere ninguno.
Body: Ninguno (No Body).
Qué hace: Prueba el @RequestParam recibiendo la categoría para filtrar el catálogo de StreetDeck.

Petición 2: Buscar producto por ID con Autenticación (GET)
Método: Selecciona GET en el menú desplegable.
URL: http://localhost:8080/api/productos/1
Headers:
Name: Authorization    Value: token_streetdeck_123

Body: Ninguno (No Body).
Qué hace: Prueba el @PathVariable (el número 1 en la ruta) y el @RequestHeader para validar la seguridad.

Petición 3: Crear un producto con rol de administrador (POST)
Método: Selecciona POST en el menú desplegable.
URL: http://localhost:8080/api/productos

Headers:
Name: X-User-Role    Value: admin
Body: Selecciona la pestaña Body y cámbiala a formato JSON (application/json):
{
"nombre": "Ruedas Uretano 52mm",
"precio": 95000,
"stock": 20,
"categoria": "ruedas"
}
Qué hace: Prueba el @RequestBody y @RequestHeader para registrar un nuevo producto en la tienda validando el rol.

Petición 4: Actualizar un producto existente (PUT)
Método: Selecciona PUT en el menú desplegable.
URL: http://localhost:8080/api/productos/1
Headers: No requiere ninguno.
Body: Selecciona la pestaña Body y cámbiala a formato JSON (application/json):
{
"nombre": "Tabla Screaming Hand 8.25 - Editada",
"precio": 235000,
"stock": 15
}
Qué hace: Prueba el @PutMapping, @PathVariable y @RequestBody para simular la actualización de datos o precio en el inventario.

Petición 5: Eliminar un producto por ID (DELETE)
Método: Selecciona DELETE en el menú desplegable.
URL: http://localhost:8080/api/productos/1
Headers: No requiere ninguno.
Body: Ninguno (No Body).
Qué hace: Prueba el @DeleteMapping y @PathVariable para dar de baja un producto del catálogo mediante su ID.