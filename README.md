# 💳 ConectaEdu - Sistema de Pagos Educativos con Interledger

Un sistema moderno de pagos educativos que utiliza el protocolo Interledger para transacciones rápidas, seguras y sin fronteras.

## 🚀 Características

- **Pagos Instantáneos**: Transacciones en tiempo real con Interledger
- **Sin Fronteras**: Pagos internacionales sin restricciones
- **Multi-Moneda**: Soporte para múltiples monedas y criptomonedas
- **Descentralizado**: Protocolo abierto sin intermediarios
- **Interfaz Moderna**: Diseño responsive y fácil de usar
- **Sin Comisiones**: Pagos sin comisiones ocultas

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Protocolo**: Interledger Protocol (ILP)
- **APIs**: Interledger Open Payments
- **Estilos**: CSS Grid, Flexbox, Font Awesome
- **Fuentes**: Google Fonts (Inter)

## 📋 Requisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Conexión a internet
- Billetera digital compatible con Interledger

## 🚀 Instalación y Uso

### 1. Clonar o Descargar
```bash
# Si usas Git
git clone [URL_DEL_REPOSITORIO]

# O simplemente descarga los archivos
```

### 2. Abrir el Sistema
1. Abre el archivo `index.html` en tu navegador
2. El sistema se cargará automáticamente

### 3. Configurar Billetera
El sistema soporta varios tipos de billeteras:

#### 🔗 **Billeteras de Prueba (Recomendado para testing)**
- **URL de Prueba**: `https://wallet.interledger-test.dev/`
- **Payment Pointer**: `$ilp.interledger-test.dev/monas`

#### 🌐 **Billeteras de Producción**
- **Interledger Wallet**: `https://wallet.interledger.com/accounts/tu-cuenta`
- **Payment Pointer**: `$ilp.dominio.com/cuenta`

#### 💰 **Otras Billeteras Soportadas**
- **URLs Genéricas**: `https://tu-billetera.com/accounts/cuenta`
- **Direcciones de Cripto**: `0x...`, `bc1...`, `1...`, `3...`
- **Emails**: `tu@email.com`

## 📖 Guía de Uso

### Paso 1: Información del Estudiante
1. Completa el **Nombre Completo**
2. Ingresa el **ID de Estudiante**
3. Proporciona un **Correo Electrónico** válido

### Paso 2: Detalles del Pago
1. Selecciona el **Tipo de Pago**:
   - Matrícula
   - Mensualidad
   - Examen
   - Materiales
   - Otro
2. Ingresa el **Monto** (máximo $10,000)
3. Añade un **Concepto** (opcional)

### Paso 3: Método de Pago
1. Selecciona **Billetera Digital** (recomendado)
2. Ingresa tu **dirección de billetera**:
   - Para pruebas: `https://wallet.interledger-test.dev/`
   - Para producción: `$ilp.tu-dominio.com/cuenta`
3. Asigna un **nombre a tu billetera**

### Paso 4: Confirmar y Pagar
1. Revisa el **Resumen del Pago**
2. Haz clic en **"Pagar con Interledger"**
3. El sistema procesará el pago automáticamente
4. Recibirás un **comprobante de pago**

## 🔧 Configuración Avanzada

### Personalizar Billeteras
Puedes agregar más ejemplos de billeteras editando el archivo `index.html`:

```html
<div class="example-wallet" onclick="setWalletExample('TU_URL_AQUI')">
    <i class="fas fa-wallet"></i>
    <span>Nombre de tu Billetera</span>
    <code>tu-url-aqui</code>
</div>
```

### Modificar Validaciones
Edita el archivo `interledger-payment.js` para personalizar las validaciones:

```javascript
// Agregar nuevo formato de billetera
const miBilleteraRegex = /^https:\/\/mi-billetera\.com\/[a-zA-Z0-9._/-]+$/;
```

## 🧪 Modo de Prueba

El sistema incluye un modo de simulación para desarrollo:

1. **Billeteras de Prueba**: Usa `https://wallet.interledger-test.dev/`
2. **Pagos Simulados**: El sistema simula el procesamiento
3. **Sin Dinero Real**: Perfecto para testing

## 📁 Estructura del Proyecto

```
centro-de-pago/
├── index.html              # Página principal
├── styles.css              # Estilos CSS
├── script.js               # Lógica básica del formulario
├── interledger-payment.js  # Sistema de pagos Interledger
└── README.md              # Este archivo
```

## 🔒 Seguridad

- **Validación de Datos**: Todos los campos son validados
- **Sanitización**: Los datos se limpian antes del procesamiento
- **Protocolo Seguro**: Interledger utiliza criptografía de punta
- **Sin Almacenamiento**: No se guardan datos sensibles localmente

## 🐛 Solución de Problemas

### Error: "Billetera no encontrada"
- Verifica que la URL de tu billetera sea correcta
- Asegúrate de que la billetera esté en línea
- Usa el formato correcto según el tipo de billetera

### Error: "Formato de billetera no reconocido"
- Revisa que la URL tenga el formato correcto
- Usa uno de los ejemplos proporcionados
- Verifica que no haya espacios extra

### El pago no se procesa
- Verifica tu conexión a internet
- Asegúrate de que la billetera esté disponible
- Revisa que todos los campos estén completos

## 🌐 Billeteras Compatibles

### Billeteras de Prueba
- [Interledger Test Wallet](https://wallet.interledger-test.dev/)
- Cualquier billetera que soporte Payment Pointers

### Billeteras de Producción
- [Interledger Wallet](https://wallet.interledger.com/)
- Billeteras que soporten el protocolo Interledger
- Billeteras de criptomonedas compatibles

## 📞 Soporte

Si tienes problemas o preguntas:

1. Revisa esta documentación
2. Verifica la consola del navegador para errores
3. Asegúrate de usar una billetera compatible
4. Prueba con una billetera de prueba primero

## 🔄 Actualizaciones

### Versión 1.0.0
- ✅ Soporte completo para Interledger
- ✅ Validación de billeteras de prueba
- ✅ Interfaz moderna y responsive
- ✅ Modo de simulación para desarrollo
- ✅ Soporte para múltiples tipos de billeteras
- ✅ Rebranding a ConectaEdu

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo LICENSE para más detalles.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📚 Recursos Adicionales

- [Documentación de Interledger](https://interledger.org/)
- [Interledger Open Payments](https://openpayments.guide/)
- [Payment Pointers](https://paymentpointers.org/)

---

**¡Gracias por usar ConectaEdu! 🎓💳**

*Pagos educativos simples, seguros y sin fronteras con Interledger.*
