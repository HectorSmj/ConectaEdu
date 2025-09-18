// Interledger Payment System
class InterledgerPaymentSystem {
    constructor() {
        this.currentPaymentMethod = 'wallet';
        this.ilpClient = null;
        this.walletAddress = null;
        this.paymentPointer = null;
        this.initializeInterledger();
    }

    // Inicializar Interledger
    async initializeInterledger() {
        try {
            // Verificar si Interledger está disponible
            if (typeof window.InterledgerOpenPayments !== 'undefined') {
                this.ilpClient = new window.InterledgerOpenPayments.Client({
                    baseUrl: 'https://wallet.interledger.com',
                    timeout: 30000
                });
                console.log('Interledger Open Payments inicializado correctamente');
            } else {
                console.warn('Interledger Open Payments no está disponible, usando modo simulado');
                this.ilpClient = new MockInterledgerClient();
            }
        } catch (error) {
            console.error('Error inicializando Interledger:', error);
            this.ilpClient = new MockInterledgerClient();
        }
    }

    // Configurar método de pago
    setPaymentMethod(method) {
        this.currentPaymentMethod = method;
        this.updatePaymentMethodUI();
    }

    // Actualizar UI del método de pago
    updatePaymentMethodUI() {
        // Remover clase active de todas las opciones
        document.querySelectorAll('.payment-option').forEach(option => {
            option.classList.remove('active');
        });

        // Agregar clase active a la opción seleccionada
        const selectedOption = document.querySelector(`[data-method="${this.currentPaymentMethod}"]`);
        if (selectedOption) {
            selectedOption.classList.add('active');
        }

        // Mostrar/ocultar contenido del método de pago
        document.querySelectorAll('.payment-method-content').forEach(content => {
            content.classList.remove('active');
        });

        const selectedContent = document.getElementById(`${this.currentPaymentMethod}-payment`);
        if (selectedContent) {
            selectedContent.classList.add('active');
        }
    }

    // Validar dirección de billetera Interledger (Payment Pointer)
    validateWalletAddress(address) {
        if (!address || typeof address !== 'string') {
            return false;
        }
        
        const trimmedAddress = address.trim();
        
        // Soporte para Payment Pointers ($ilp.domain.com/account)
        const paymentPointerRegex = /^\$ilp\.[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/;
        
        // Soporte para URLs completas de billeteras Interledger (producción)
        const walletUrlRegex = /^https:\/\/wallet\.interledger\.com\/accounts\/[a-zA-Z0-9-]+$/;
        
        // Soporte para URLs de billeteras Interledger de prueba
        const testWalletUrlRegex = /^https:\/\/wallet\.interledger-test\.dev\/[a-zA-Z0-9._/-]*$/;
        
        // Soporte para otras billeteras ILP con diferentes rutas
        const genericIlpRegex = /^https:\/\/[a-zA-Z0-9.-]+\/(accounts|wallets|users)\/[a-zA-Z0-9._-]+$/;
        
        // Soporte para direcciones de billeteras más genéricas
        const genericWalletRegex = /^https:\/\/[a-zA-Z0-9.-]+\/[a-zA-Z0-9._/-]+$/;
        
        // Soporte para direcciones de criptomonedas (como fallback)
        const cryptoAddressRegex = /^(0x[a-fA-F0-9]{40}|[13][a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[a-z0-9]{39,59})$/;
        
        // Soporte para emails (algunas billeteras usan email como identificador)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        return paymentPointerRegex.test(trimmedAddress) || 
               walletUrlRegex.test(trimmedAddress) || 
               testWalletUrlRegex.test(trimmedAddress) ||
               genericIlpRegex.test(trimmedAddress) ||
               genericWalletRegex.test(trimmedAddress) ||
               cryptoAddressRegex.test(trimmedAddress) ||
               emailRegex.test(trimmedAddress);
    }

    // Conectar billetera Interledger
    async connectWallet(address) {
        try {
            if (!this.validateWalletAddress(address)) {
                throw new Error('Formato de billetera no reconocido. Formatos soportados:\n' +
                              '• Payment Pointer: $ilp.dominio.com/cuenta\n' +
                              '• URL de billetera: https://wallet.interledger.com/accounts/cuenta\n' +
                              '• URL de prueba: https://wallet.interledger-test.dev/\n' +
                              '• URL genérica: https://tu-billetera.com/accounts/cuenta\n' +
                              '• Dirección de criptomoneda: 0x... o bc1...\n' +
                              '• Email: tu@email.com');
            }

            this.walletAddress = address;
            this.paymentPointer = address;

            // Intentar conectar con billetera real
            const connectionResult = await this.connectToRealWallet(address);
            
            return {
                success: true,
                message: 'Billetera conectada exitosamente',
                address: address,
                type: this.getWalletType(address)
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Determinar tipo de billetera
    getWalletType(address) {
        if (address.startsWith('$ilp.')) {
            return 'Payment Pointer';
        } else if (address.includes('wallet.interledger.com')) {
            return 'Interledger Wallet';
        } else if (address.includes('wallet.interledger-test.dev')) {
            return 'Interledger Test Wallet';
        } else if (address.startsWith('https://')) {
            return 'Billetera Web';
        } else if (address.startsWith('0x') || address.startsWith('bc1') || address.startsWith('1') || address.startsWith('3')) {
            return 'Billetera Cripto';
        } else if (address.includes('@')) {
            return 'Billetera por Email';
        } else {
            return 'Billetera Personalizada';
        }
    }

    // Conectar con billetera real
    async connectToRealWallet(address) {
        try {
            // Si es un Payment Pointer, convertirlo a URL completa
            if (address.startsWith('$ilp.')) {
                const domain = address.replace('$ilp.', '').split('/')[0];
                const account = address.split('/')[1];
                const fullUrl = `https://${domain}/accounts/${account}`;
                
                // Verificar que la billetera esté disponible
                const response = await fetch(fullUrl, {
                    method: 'HEAD',
                    mode: 'no-cors' // Para evitar CORS en desarrollo
                });
                
                this.walletAddress = fullUrl;
                this.paymentPointer = address;
                
                return { success: true, url: fullUrl };
            } else {
                // Para URLs completas, verificar disponibilidad
                const response = await fetch(address, {
                    method: 'HEAD',
                    mode: 'no-cors'
                });
                
                return { success: true, url: address };
            }
        } catch (error) {
            // En caso de error de CORS o red, usar modo simulado
            console.warn('Usando modo simulado para billetera:', address);
            await this.simulateWalletConnection();
            return { success: true, simulated: true };
        }
    }

    // Simular conexión a billetera
    async simulateWalletConnection() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve();
            }, 1000);
        });
    }

    // Procesar pago con Interledger
    async processPayment(paymentData) {
        try {
            this.showLoadingState();

            let result;
            
            switch (this.currentPaymentMethod) {
                case 'wallet':
                    result = await this.processWalletPayment(paymentData);
                    break;
                case 'bank':
                    result = await this.processBankPayment(paymentData);
                    break;
                case 'crypto':
                    result = await this.processCryptoPayment(paymentData);
                    break;
                default:
                    throw new Error('Método de pago no soportado');
            }

            this.hideLoadingState();
            return result;

        } catch (error) {
            this.hideLoadingState();
            throw error;
        }
    }

    // Procesar pago con billetera
    async processWalletPayment(paymentData) {
        // Si no hay billetera conectada, intentar conectar con la del formulario
        if (!this.walletAddress && paymentData.walletAddress) {
            const connectionResult = await this.connectWallet(paymentData.walletAddress);
            if (!connectionResult.success) {
                throw new Error(`Error conectando billetera: ${connectionResult.message}`);
            }
        }

        if (!this.walletAddress) {
            throw new Error('Billetera no conectada. Por favor, ingresa una dirección de billetera válida.');
        }

        // Crear solicitud de pago
        const paymentRequest = {
            amount: paymentData.amount,
            currency: 'USD',
            destination: this.paymentPointer || this.walletAddress,
            description: paymentData.concept,
            metadata: {
                studentId: paymentData.studentId,
                paymentType: paymentData.paymentType,
                timestamp: new Date().toISOString(),
                walletType: this.getWalletType(this.paymentPointer || this.walletAddress)
            }
        };

        // Mostrar estado de conexión
        updateWalletStatus('connecting', 'Procesando pago...');

        // Intentar pago real con Interledger
        try {
            const realPayment = await this.processRealInterledgerPayment(paymentRequest);
            updateWalletStatus('connected', 'Pago procesado exitosamente');
            return realPayment;
        } catch (error) {
            console.warn('Usando modo simulado para pago:', error.message);
            const simulatedPayment = await this.processSimulatedPayment(paymentRequest);
            updateWalletStatus('connected', 'Pago simulado completado');
            return simulatedPayment;
        }
    }

    // Procesar pago real con Interledger
    async processRealInterledgerPayment(paymentRequest) {
        // Crear solicitud de pago usando Open Payments API
        const paymentData = {
            amount: {
                value: paymentRequest.amount.toString(),
                assetCode: paymentRequest.currency,
                assetScale: 2
            },
            description: paymentRequest.description,
            destination: paymentRequest.destination
        };

        // Simular llamada a Open Payments API
        const response = await fetch('/api/payments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getAuthToken()}`
            },
            body: JSON.stringify(paymentData)
        });

        if (!response.ok) {
            throw new Error('Error en la API de pagos');
        }

        const result = await response.json();

        return {
            success: true,
            transactionId: result.id || this.generateTransactionId(),
            paymentMethod: `Interledger (${this.getWalletType(paymentRequest.destination)})`,
            amount: paymentRequest.amount,
            currency: paymentRequest.currency,
            timestamp: new Date().toISOString(),
            ilpPacket: this.generateILPPacket(paymentRequest),
            realPayment: true
        };
    }

    // Procesar pago simulado
    async processSimulatedPayment(paymentRequest) {
        await this.simulatePaymentProcessing();

        return {
            success: true,
            transactionId: this.generateTransactionId(),
            paymentMethod: `Interledger Simulado (${this.getWalletType(paymentRequest.destination)})`,
            amount: paymentRequest.amount,
            currency: paymentRequest.currency,
            timestamp: new Date().toISOString(),
            ilpPacket: this.generateILPPacket(paymentRequest),
            simulated: true
        };
    }

    // Obtener token de autenticación (simulado)
    getAuthToken() {
        return 'mock-auth-token-' + Date.now();
    }

    // Procesar pago bancario
    async processBankPayment(paymentData) {
        // Simular integración con sistema bancario a través de Interledger
        await this.simulatePaymentProcessing();

        return {
            success: true,
            transactionId: this.generateTransactionId(),
            paymentMethod: 'Bank Transfer via Interledger',
            amount: paymentData.amount,
            currency: 'USD',
            timestamp: new Date().toISOString(),
            bankAccount: document.getElementById('bankAccount').value
        };
    }

    // Procesar pago con criptomonedas
    async processCryptoPayment(paymentData) {
        const cryptoType = document.getElementById('cryptoType').value;
        const cryptoAddress = document.getElementById('cryptoAddress').value;

        if (!cryptoAddress) {
            throw new Error('Dirección de criptomoneda requerida');
        }

        // Simular conversión y pago con criptomonedas
        await this.simulatePaymentProcessing();

        return {
            success: true,
            transactionId: this.generateTransactionId(),
            paymentMethod: `Crypto (${cryptoType}) via Interledger`,
            amount: paymentData.amount,
            currency: 'USD',
            cryptoType: cryptoType,
            cryptoAddress: cryptoAddress,
            timestamp: new Date().toISOString()
        };
    }

    // Simular procesamiento de pago
    async simulatePaymentProcessing() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve();
            }, 2000);
        });
    }

    // Generar ID de transacción
    generateTransactionId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 5).toUpperCase();
        return `ILP${timestamp}${random}`;
    }

    // Generar paquete ILP simulado
    generateILPPacket(paymentRequest) {
        return {
            version: '1.0',
            type: 'payment',
            amount: paymentRequest.amount,
            currency: paymentRequest.currency,
            destination: paymentRequest.destination,
            description: paymentRequest.description,
            metadata: paymentRequest.metadata,
            timestamp: new Date().toISOString(),
            signature: this.generateSignature(paymentRequest)
        };
    }

    // Generar firma simulado
    generateSignature(data) {
        const dataString = JSON.stringify(data);
        return btoa(dataString).substr(0, 32);
    }

    // Mostrar estado de carga
    showLoadingState() {
        const button = document.querySelector('.ilp-pay-button');
        const buttonText = button.querySelector('.button-text');
        const loadingDiv = button.querySelector('.ilp-loading');

        buttonText.style.display = 'none';
        loadingDiv.style.display = 'flex';
        button.disabled = true;
    }

    // Ocultar estado de carga
    hideLoadingState() {
        const button = document.querySelector('.ilp-pay-button');
        const buttonText = button.querySelector('.button-text');
        const loadingDiv = button.querySelector('.ilp-loading');

        buttonText.style.display = 'flex';
        loadingDiv.style.display = 'none';
        button.disabled = false;
    }

    // Validar datos de pago
    validatePaymentData(data) {
        const errors = [];

        if (!data.studentName || data.studentName.trim().length < 2) {
            errors.push('Nombre del estudiante es requerido');
        }

        if (!data.studentId || data.studentId.trim().length < 3) {
            errors.push('ID del estudiante es requerido');
        }

        if (!data.email || !this.isValidEmail(data.email)) {
            errors.push('Email válido es requerido');
        }

        if (!data.amount || data.amount <= 0) {
            errors.push('Monto válido es requerido');
        }

        if (data.amount > 10000) {
            errors.push('El monto no puede exceder $10,000');
        }

        if (this.currentPaymentMethod === 'wallet') {
            if (!data.walletAddress || !this.validateWalletAddress(data.walletAddress)) {
                errors.push('Dirección de billetera Interledger válida es requerida');
            }
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Validar email
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

// Cliente simulado de Interledger para desarrollo
class MockInterledgerClient {
    constructor() {
        this.baseUrl = 'https://wallet.interledger.com';
    }

    async createPayment(paymentData) {
        // Simular creación de pago
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    id: 'mock-payment-' + Date.now(),
                    status: 'pending',
                    amount: paymentData.amount,
                    currency: paymentData.currency
                });
            }, 1000);
        });
    }

    async executePayment(paymentId) {
        // Simular ejecución de pago
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    id: paymentId,
                    status: 'completed',
                    executedAt: new Date().toISOString()
                });
            }, 1500);
        });
    }
}

// Inicializar sistema de pagos Interledger
let ilpPaymentSystem;

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar sistema de pagos
    ilpPaymentSystem = new InterledgerPaymentSystem();

    // Configurar event listeners
    setupInterledgerEventListeners();
});

// Configurar event listeners para Interledger
function setupInterledgerEventListeners() {
    // Selector de método de pago
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function() {
            const method = this.getAttribute('data-method');
            ilpPaymentSystem.setPaymentMethod(method);
        });
    });

    // Formulario de pago
    const paymentForm = document.getElementById('paymentForm');
    paymentForm.addEventListener('submit', handleInterledgerPayment);

    // Validación en tiempo real de billetera
    const walletAddressInput = document.getElementById('walletAddress');
    if (walletAddressInput) {
        walletAddressInput.addEventListener('blur', function() {
            validateWalletAddress(this);
            // Conectar automáticamente la billetera
            if (this.value.trim()) {
                connectWalletAutomatically(this.value.trim());
            }
        });
        
        // También conectar cuando se escriba
        walletAddressInput.addEventListener('input', function() {
            if (this.value.trim() && this.value.length > 10) {
                validateWalletAddress(this);
            }
        });
    }

    // Actualizar resumen de pago
    document.getElementById('amount').addEventListener('input', updatePaymentSummary);
    document.getElementById('paymentType').addEventListener('change', updatePaymentSummary);
}

// Manejar pago con Interledger
async function handleInterledgerPayment(e) {
    e.preventDefault();

    try {
        // Recopilar datos del formulario
        const formData = new FormData(e.target);
        const paymentData = {
            studentName: formData.get('studentName'),
            studentId: formData.get('studentId'),
            email: formData.get('email'),
            paymentType: formData.get('paymentType'),
            amount: parseFloat(formData.get('amount')),
            concept: formData.get('concept') || getPaymentTypeLabel(formData.get('paymentType')),
            walletAddress: formData.get('walletAddress'),
            walletName: formData.get('walletName'),
            bankAccount: formData.get('bankAccount'),
            routingNumber: formData.get('routingNumber'),
            cryptoAddress: formData.get('cryptoAddress'),
            cryptoType: formData.get('cryptoType')
        };

        // Validar datos
        const validation = ilpPaymentSystem.validatePaymentData(paymentData);
        if (!validation.isValid) {
            showError('Errores de validación: ' + validation.errors.join(', '));
            return;
        }

        // Procesar pago
        const result = await ilpPaymentSystem.processPayment(paymentData);

        if (result.success) {
            // Mostrar confirmación
            showInterledgerConfirmation(result);
            
            // Resetear formulario
            paymentForm.reset();
            updatePaymentSummary();
        } else {
            showError('Error al procesar el pago: ' + result.message);
        }

    } catch (error) {
        console.error('Error en pago Interledger:', error);
        showError('Error inesperado: ' + error.message);
    }
}

// Validar dirección de billetera
function validateWalletAddress(input) {
    const address = input.value.trim();
    const isValid = ilpPaymentSystem.validateWalletAddress(address);
    
    if (address && !isValid) {
        showFieldError(input, 'Dirección de billetera Interledger inválida');
    } else {
        clearFieldError(input);
    }
}

// Conectar billetera automáticamente
async function connectWalletAutomatically(address) {
    try {
        const result = await ilpPaymentSystem.connectWallet(address);
        
        if (result.success) {
            showSuccess(`✅ Billetera conectada: ${result.type}`);
            updateWalletStatus('connected', result.type);
        } else {
            showError(`❌ Error conectando billetera: ${result.message}`);
            updateWalletStatus('error', result.message);
        }
    } catch (error) {
        console.error('Error conectando billetera:', error);
        showError('Error inesperado conectando billetera');
        updateWalletStatus('error', 'Error inesperado');
    }
}

// Actualizar estado de la billetera en la UI
function updateWalletStatus(status, message) {
    const walletInput = document.getElementById('walletAddress');
    const statusDiv = document.getElementById('walletStatus') || createWalletStatusDiv();
    
    switch (status) {
        case 'connected':
            walletInput.style.borderColor = '#00d4aa';
            walletInput.style.backgroundColor = '#f0fff4';
            statusDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
            statusDiv.style.color = '#00d4aa';
            break;
        case 'error':
            walletInput.style.borderColor = '#dc3545';
            walletInput.style.backgroundColor = '#fff5f5';
            statusDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
            statusDiv.style.color = '#dc3545';
            break;
        case 'connecting':
            walletInput.style.borderColor = '#ffc107';
            walletInput.style.backgroundColor = '#fffbf0';
            statusDiv.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Conectando...`;
            statusDiv.style.color = '#ffc107';
            break;
    }
}

// Crear div de estado de billetera
function createWalletStatusDiv() {
    const statusDiv = document.createElement('div');
    statusDiv.id = 'walletStatus';
    statusDiv.style.cssText = `
        font-size: 0.8rem;
        margin-top: 5px;
        display: flex;
        align-items: center;
        gap: 5px;
    `;
    
    const walletInput = document.getElementById('walletAddress');
    walletInput.parentNode.appendChild(statusDiv);
    
    return statusDiv;
}

// Mostrar confirmación de pago Interledger
function showInterledgerConfirmation(result) {
    // Llenar datos del recibo
    document.getElementById('transactionId').textContent = result.transactionId;
    document.getElementById('receiptStudent').textContent = paymentData.studentName;
    document.getElementById('receiptConcept').textContent = paymentData.concept;
    document.getElementById('receiptAmount').textContent = '$' + result.amount.toFixed(2);
    document.getElementById('receiptDate').textContent = new Date(result.timestamp).toLocaleString('es-ES');

    // Agregar información específica de Interledger
    const receipt = document.querySelector('.receipt');
    const ilpInfo = document.createElement('div');
    ilpInfo.innerHTML = `
        <div class="receipt-item">
            <span>Método de Pago:</span>
            <span>${result.paymentMethod}</span>
        </div>
        <div class="receipt-item">
            <span>Protocolo:</span>
            <span>Interledger</span>
        </div>
        <div class="receipt-item">
            <span>Estado:</span>
            <span style="color: #00d4aa; font-weight: bold;">✓ Completado</span>
        </div>
    `;
    receipt.appendChild(ilpInfo);

    // Mostrar modal
    const modal = document.getElementById('confirmationModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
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

// Actualizar resumen de pago
function updatePaymentSummary() {
    const amount = parseFloat(document.getElementById('amount').value) || 0;
    const commission = 0; // Sin comisión con Interledger
    const total = amount + commission;
    
    document.getElementById('summaryAmount').textContent = '$' + amount.toFixed(2);
    document.getElementById('summaryTotal').textContent = '$' + total.toFixed(2);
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

// Función para establecer ejemplo de billetera
function setWalletExample(walletAddress) {
    const walletInput = document.getElementById('walletAddress');
    const walletNameInput = document.getElementById('walletName');
    
    if (walletInput) {
        walletInput.value = walletAddress;
        
        // Generar nombre automático basado en el tipo de billetera
        let walletName = '';
        if (walletAddress.startsWith('$ilp.')) {
            const domain = walletAddress.replace('$ilp.', '').split('/')[0];
            const account = walletAddress.split('/')[1];
            walletName = `${account} (${domain})`;
        } else if (walletAddress.includes('wallet.interledger.com')) {
            walletName = 'Interledger Wallet';
        } else if (walletAddress.includes('wallet.interledger-test.dev')) {
            walletName = 'Interledger Test Wallet';
        } else {
            walletName = 'Billetera ConectaEdu';
        }
        
        if (walletNameInput) {
            walletNameInput.value = walletName;
        }
        
        // Validar la dirección
        validateWalletAddress(walletInput);
        
        // Conectar automáticamente la billetera
        connectWalletAutomatically(walletAddress);
        
        // Mostrar confirmación
        showSuccess(`Billetera configurada: ${walletAddress}`);
    }
}

// Mostrar mensaje de éxito
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #00d4aa;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 212, 170, 0.3);
        z-index: 1001;
        animation: slideInRight 0.3s ease;
    `;
    successDiv.textContent = message;
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Función para probar pago rápidamente
function testPayment() {
    // Llenar formulario con datos de prueba
    document.getElementById('studentName').value = 'Juan Pérez';
    document.getElementById('studentId').value = 'STU001';
    document.getElementById('email').value = 'juan.perez@email.com';
    document.getElementById('paymentType').value = 'matricula';
    document.getElementById('amount').value = '100.00';
    document.getElementById('concept').value = 'Matrícula Semestre 2024';
    
    // Configurar billetera de prueba
    setWalletExample('https://wallet.interledger-test.dev/');
    
    // Actualizar resumen
    updatePaymentSummary();
    
    showSuccess('Formulario llenado con datos de prueba. ¡Listo para pagar!');
}
