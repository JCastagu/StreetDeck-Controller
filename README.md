StreetDeck - Libreta de pruebas

http://localhost:8080/

Ejecutar el proyecto

./mvnw spring-boot:run
o
mvn spring-boot:run

Si no abre por puerto:
$env:SERVER_PORT="8081"
mvn spring-boot:

$

Credenciales admin:`admin@streetdeck.co` /`123456` .

Swagger

http://localhost:8080/swagger-ui.html

Registro y Login

Registrar usuario

Metodo: POST

URL: http://localhost:8080/api/auth/register

Headers: Content-Type: application/json

Body:
{
"nombres": "Juan",
"apellidos": "Perez",
"email": "juan@streetdeck.com",
"contrasena": "123",
"rol": "cliente"
}

Iniciar sesion

Metodo: POST

URL: http://localhost:8080/api/auth/login

Headers: Content-Type: application/json

Body:


Productos

1. Filtrar por categoria

Metodo: GET

URL: http://localhost:8080/api/productos?categoria=tablas

Headers: Ninguno

Body: Ninguno

Hace: Filtra productos por categoria con @RequestParam.

2. Buscar producto por ID

Metodo: GET

URL: http://localhost:8080/api/productos/1

Headers: Authorization: token_streetdeck_123

Body: Ninguno

Hace: Busca el producto 1 con @PathVariable y valida header.

3. Crear producto

Metodo: POST

URL: http://localhost:8080/api/productos

Headers:

Content-Type: application/json

X-User-Role: admin

Body:
{
"nombre": "Ruedas Uretano 52mm",
"precio": 95000,
"stock": 20,
"categoria": "ruedas"
}

Hace: Crea un producto con @RequestBody y revisa el rol.

4. Actualizar producto

Metodo: PUT

URL: http://localhost:8080/api/productos/1

Headers: Content-Type: application/json

Body:
{
"nombre": "Tabla Screaming Hand 8.25 - Editada",
"precio": 235000,
"stock": 15
}

Hace: Actualiza el producto 1 con @PutMapping, @PathVariable y @RequestBody.

5. Eliminar producto

Metodo: DELETE

URL: http://localhost:8080/api/productos/1

Headers: Ninguno

Body: Ninguno

Hace: Elimina el producto 1 con @DeleteMapping y @PathVariable.

Usuarios

GET http://localhost:8080/api/usuarios

GET http://localhost:8080/api/usuarios/1

PUT http://localhost:8080/api/usuarios/1

PATCH http://localhost:8080/api/usuarios/1

DELETE http://localhost:8080/api/usuarios/1