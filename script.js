// Variables globales
let paymentForm;
let confirmationModal;
let currentPaymentData = {};

// Inicialización cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    setupEventListeners();
    setupFormValidation();
});

// Inicializar elementos del DOM
function initializeElements() {
    paymentForm = document.getElementById('paymentForm');
    confirmationModal = document.getElementById('confirmationModal');
}

// Configurar event listeners
function setupEventListeners() {
    // Formulario de pago
    paymentForm.addEventListener('submit', handlePaymentSubmit);
    
    // Actualizar resumen en tiempo real
    document.getElementById('amount').addEventListener('input', updatePaymentSummary);
    document.getElementById('paymentType').addEventListener('change', updatePaymentSummary);
    
    // Formatear número de tarjeta
    document.getElementById('cardNumber').addEventListener('input', formatCardNumber);
    
    // Formatear fecha de vencimiento
    document.getElementById('expiryDate').addEventListener('input', formatExpiryDate);
    
    // Formatear CVV
    document.getElementById('cvv').addEventListener('input', formatCVV);
    
    // Botones del modal
    document.getElementById('printReceipt').addEventListener('click', printReceipt);
    document.getElementById('newPayment').addEventListener('click', newPayment);
    
    // Cerrar modal al hacer clic fuera
    confirmationModal.addEventListener('click', function(e) {
        if (e.target === confirmationModal) {
            closeModal();
        }
    });
}

// Configurar validaciones del formulario
function setupFormValidation() {
    const inputs = paymentForm.querySelectorAll('input[required], select[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

// Manejar envío del formulario
async function handlePaymentSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    // Mostrar loading
    const submitButton = paymentForm.querySelector('.pay-button');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML = '<div class="loading"></div> Procesando...';
    submitButton.disabled = true;
    
    try {
        // Simular procesamiento de pago
        await simulatePaymentProcessing();
        
        // Guardar datos del pago
        savePaymentData();
        
        // Mostrar modal de confirmación
        showConfirmationModal();
        
        // Resetear formulario
        paymentForm.reset();
        updatePaymentSummary();
        
    } catch (error) {
        showError('Error al procesar el pago. Por favor, inténtalo de nuevo.');
    } finally {
        // Restaurar botón
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

// Simular procesamiento de pago
function simulatePaymentProcessing() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve();
        }, 2000);
    });
}

// Guardar datos del pago
function savePaymentData() {
    const formData = new FormData(paymentForm);
    currentPaymentData = {
        transactionId: generateTransactionId(),
        studentName: formData.get('studentName'),
        studentId: formData.get('studentId'),
        email: formData.get('email'),
        paymentType: formData.get('paymentType'),
        amount: parseFloat(formData.get('amount')),
        concept: formData.get('concept') || getPaymentTypeLabel(formData.get('paymentType')),
        date: new Date().toLocaleString('es-ES'),
        cardNumber: maskCardNumber(formData.get('cardNumber'))
    };
}

// Generar ID de transacción
function generateTransactionId() {
    return 'EDU' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
}

// Obtener etiqueta del tipo de pago
function getPaymentTypeLabel(type) {
    const types = {
        'matricula': 'Matrícula',
        'mensualidad': 'Mensualidad',
        'examen': 'Examen',
        'materiales': 'Materiales',
        'otro': 'Otro'
    };
    return types[type] || 'Pago Educativo';
}

// Enmascarar número de tarjeta
function maskCardNumber(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');
    return '**** **** **** ' + cleaned.slice(-4);
}

// Mostrar modal de confirmación
function showConfirmationModal() {
    // Llenar datos del recibo
    document.getElementById('transactionId').textContent = currentPaymentData.transactionId;
    document.getElementById('receiptStudent').textContent = currentPaymentData.studentName;
    document.getElementById('receiptConcept').textContent = currentPaymentData.concept;
    document.getElementById('receiptAmount').textContent = '$' + currentPaymentData.amount.toFixed(2);
    document.getElementById('receiptDate').textContent = currentPaymentData.date;
    
    // Mostrar modal
    confirmationModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Cerrar modal
function closeModal() {
    confirmationModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Imprimir recibo
function printReceipt() {
    const printContent = `
        <html>
            <head>
                <title>Comprobante de Pago - ConectaEdu</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .receipt { border: 1px solid #ccc; padding: 20px; }
                    .receipt-item { display: flex; justify-content: space-between; margin-bottom: 10px; }
                    .total { font-weight: bold; border-top: 2px solid #333; padding-top: 10px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>ConectaEdu - Comprobante de Pago</h1>
                    <p>Pagos educativos simples y seguros</p>
                </div>
                <div class="receipt">
                    <div class="receipt-item">
                        <span>ID de Transacción:</span>
                        <span>${currentPaymentData.transactionId}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Estudiante:</span>
                        <span>${currentPaymentData.studentName}</span>
                    </div>
                    <div class="receipt-item">
                        <span>ID de Estudiante:</span>
                        <span>${currentPaymentData.studentId}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Concepto:</span>
                        <span>${currentPaymentData.concept}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Monto:</span>
                        <span>$${currentPaymentData.amount.toFixed(2)}</span>
                    </div>
                    <div class="receipt-item">
                        <span>Fecha:</span>
                        <span>${currentPaymentData.date}</span>
                    </div>
                    <div class="receipt-item total">
                        <span>Total Pagado:</span>
                        <span>$${currentPaymentData.amount.toFixed(2)}</span>
                    </div>
                </div>
                <p style="text-align: center; margin-top: 30px; color: #666;">
                    Gracias por usar ConectaEdu
                </p>
            </body>
        </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
}

// Nuevo pago
function newPayment() {
    closeModal();
    paymentForm.scrollIntoView({ behavior: 'smooth' });
}

// Actualizar resumen de pago
function updatePaymentSummary() {
    const amount = parseFloat(document.getElementById('amount').value) || 0;
    const commission = 0; // Sin comisión para simplificar
    const total = amount + commission;
    
    document.getElementById('summaryAmount').textContent = '$' + amount.toFixed(2);
    document.getElementById('summaryTotal').textContent = '$' + total.toFixed(2);
}

// Formatear número de tarjeta
function formatCardNumber(e) {
    let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    if (formattedValue.length > 19) {
        formattedValue = formattedValue.substr(0, 19);
    }
    e.target.value = formattedValue;
}

// Formatear fecha de vencimiento
function formatExpiryDate(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value;
}

// Formatear CVV
function formatCVV(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) {
        value = value.substring(0, 4);
    }
    e.target.value = value;
}

// Validar formulario
function validateForm() {
    let isValid = true;
    const inputs = paymentForm.querySelectorAll('input[required], select[required]');
    
    inputs.forEach(input => {
        if (!validateField({ target: input })) {
            isValid = false;
        }
    });
    
    // Validaciones específicas
    if (!validateCardNumber()) isValid = false;
    if (!validateExpiryDate()) isValid = false;
    if (!validateCVV()) isValid = false;
    if (!validateAmount()) isValid = false;
    
    return isValid;
}

// Validar campo individual
function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    const fieldName = field.getAttribute('name');
    
    clearFieldError(field);
    
    if (!value) {
        showFieldError(field, 'Este campo es obligatorio');
        return false;
    }
    
    // Validaciones específicas por tipo de campo
    switch (fieldName) {
        case 'email':
            if (!isValidEmail(value)) {
                showFieldError(field, 'Ingresa un email válido');
                return false;
            }
            break;
        case 'studentId':
            if (value.length < 3) {
                showFieldError(field, 'El ID debe tener al menos 3 caracteres');
                return false;
            }
            break;
    }
    
    return true;
}

// Validar número de tarjeta
function validateCardNumber() {
    const cardNumber = document.getElementById('cardNumber');
    const value = cardNumber.value.replace(/\s/g, '');
    
    if (value.length < 13 || value.length > 19) {
        showFieldError(cardNumber, 'El número de tarjeta debe tener entre 13 y 19 dígitos');
        return false;
    }
    
    if (!isValidCardNumber(value)) {
        showFieldError(cardNumber, 'Número de tarjeta inválido');
        return false;
    }
    
    return true;
}

// Validar fecha de vencimiento
function validateExpiryDate() {
    const expiryDate = document.getElementById('expiryDate');
    const value = expiryDate.value;
    
    if (!/^\d{2}\/\d{2}$/.test(value)) {
        showFieldError(expiryDate, 'Formato de fecha inválido (MM/AA)');
        return false;
    }
    
    const [month, year] = value.split('/');
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;
    
    if (parseInt(month) < 1 || parseInt(month) > 12) {
        showFieldError(expiryDate, 'Mes inválido');
        return false;
    }
    
    if (parseInt(year) < currentYear || 
        (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
        showFieldError(expiryDate, 'La tarjeta ha expirado');
        return false;
    }
    
    return true;
}

// Validar CVV
function validateCVV() {
    const cvv = document.getElementById('cvv');
    const value = cvv.value;
    
    if (value.length < 3 || value.length > 4) {
        showFieldError(cvv, 'CVV debe tener 3 o 4 dígitos');
        return false;
    }
    
    return true;
}

// Validar monto
function validateAmount() {
    const amount = document.getElementById('amount');
    const value = parseFloat(amount.value);
    
    if (isNaN(value) || value <= 0) {
        showFieldError(amount, 'Ingresa un monto válido mayor a 0');
        return false;
    }
    
    if (value > 10000) {
        showFieldError(amount, 'El monto no puede exceder $10,000');
        return false;
    }
    
    return true;
}

// Mostrar error en campo
function showFieldError(field, message) {
    clearFieldError(field);
    
    field.style.borderColor = '#dc3545';
    field.style.backgroundColor = '#fff5f5';
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.style.color = '#dc3545';
    errorDiv.style.fontSize = '0.8rem';
    errorDiv.style.marginTop = '5px';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

// Limpiar error de campo
function clearFieldError(field) {
    field.style.borderColor = '#e1e5e9';
    field.style.backgroundColor = '#fafbfc';
    
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
}

// Mostrar error general
function showError(message) {
    // Crear notificación de error
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #dc3545;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 1001;
        animation: slideInRight 0.3s ease;
    `;
    errorDiv.textContent = message;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Validar email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validar número de tarjeta usando algoritmo de Luhn
function isValidCardNumber(cardNumber) {
    let sum = 0;
    let isEven = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber.charAt(i));
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

// Agregar estilos para animaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
