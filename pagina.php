<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ConectaEdu - Pagos con Interledger</title>
    <link rel="stylesheet" href="styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <!-- Interledger SDK -->
    <script src="https://unpkg.com/@interledger/open-payments@1.0.0/dist/index.umd.js"></script>
    <script src="https://unpkg.com/@interledger/rafiki@1.0.0/dist/index.umd.js"></script>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <header class="header">
            <div class="logo">
                <i class="fas fa-graduation-cap"></i>
                <h1>ConectaEdu</h1>
                <span class="ilp-badge">Powered by Interledger</span>
            </div>
            <p class="tagline">Pagos educativos con Interledger - Rápidos, seguros y sin fronteras</p>
        </header>

        <!-- Main Content -->
        <main class="main-content">
            <div class="payment-card">
                <div class="card-header">
                    <h2>Realizar Pago Educativo</h2>
                    <p>Proceso simple de punto A a punto B</p>
                </div>

                <form id="paymentForm" class="payment-form">
                    <!-- Información del Estudiante -->
                    <div class="form-section">
                        <h3><i class="fas fa-user"></i> Información del Estudiante</h3>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="studentName">Nombre Completo</label>
                                <input type="text" id="studentName" name="studentName" required>
                            </div>
                            <div class="form-group">
                                <label for="studentId">ID de Estudiante</label>
                                <input type="text" id="studentId" name="studentId" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="email">Correo Electrónico</label>
                            <input type="email" id="email" name="email" required>
                        </div>
                    </div>

                    <!-- Información del Pago -->
                    <div class="form-section">
                        <h3><i class="fas fa-credit-card"></i> Detalles del Pago</h3>
                        <div class="form-group">
                            <label for="paymentType">Tipo de Pago</label>
                            <select id="paymentType" name="paymentType" required>
                                <option value="">Seleccionar tipo de pago</option>
                                <option value="matricula">Matrícula</option>
                                <option value="mensualidad">Mensualidad</option>
                                <option value="examen">Examen</option>
                                <option value="materiales">Materiales</option>
                                <option value="otro">Otro</option>
                            </select>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="amount">Monto</label>
                                <div class="amount-input">
                                    <span class="currency">$</span>
                                    <input type="number" id="amount" name="amount" min="0" step="0.01" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="concept">Concepto</label>
                                <input type="text" id="concept" name="concept" placeholder="Descripción del pago">
                            </div>
                        </div>
                    </div>

                    <!-- Información de Pago Interledger -->
                    <div class="form-section">
                        <h3><i class="fas fa-network-wired"></i> Método de Pago Interledger</h3>
                        <div class="payment-method-selector">
                            <div class="payment-option active" data-method="wallet">
                                <i class="fas fa-wallet"></i>
                                <span>Billetera Digital</span>
                            </div>
                            <div class="payment-option" data-method="bank">
                                <i class="fas fa-university"></i>
                                <span>Transferencia Bancaria</span>
                            </div>
                            <div class="payment-option" data-method="crypto">
                                <i class="fas fa-coins"></i>
                                <span>Criptomonedas</span>
                            </div>
                        </div>
                        
                        <div id="wallet-payment" class="payment-method-content active">
                            <div class="form-group">
                                <label for="walletAddress">Payment Pointer o Dirección de Billetera</label>
                                <input type="text" id="walletAddress" name="walletAddress" placeholder="https://wallet.interledger-test.dev/" required>
                                <div id="walletStatus" style="display: none; font-size: 0.8rem; margin-top: 5px; display: flex; align-items: center; gap: 5px;"></div>
                                <small class="help-text">
                                    <strong>Formatos soportados:</strong><br>
                                    • URL de prueba: <code>https://wallet.interledger-test.dev/</code><br>
                                    • Payment Pointer: <code>$ilp.interledger-test.dev/monas</code><br>
                                    • URL completa: <code>https://wallet.interledger.com/accounts/tu-cuenta</code>
                                </small>
                            </div>
                            <div class="form-group">
                                <label for="walletName">Nombre de la Billetera</label>
                                <input type="text" id="walletName" name="walletName" placeholder="Mi Billetera ConectaEdu" required>
                            </div>
                            <div class="wallet-examples">
                                <h4>Ejemplos de Billeteras Compatibles:</h4>
                                <div class="example-wallets">
                                    <div class="example-wallet" onclick="setWalletExample('https://wallet.interledger-test.dev/')">
                                        <i class="fas fa-wallet"></i>
                                        <span>Billetera de Prueba</span>
                                        <code>https://wallet.interledger-test.dev/</code>
                                    </div>
                                    <div class="example-wallet" onclick="setWalletExample('$ilp.interledger-test.dev/monas')">
                                        <i class="fas fa-graduation-cap"></i>
                                        <span>Payment Pointer Test</span>
                                        <code>$ilp.interledger-test.dev/monas</code>
                                    </div>
                                    <div class="example-wallet" onclick="setWalletExample('https://wallet.interledger.com/accounts/test')">
                                        <i class="fas fa-university"></i>
                                        <span>Interledger Wallet</span>
                                        <code>https://wallet.interledger.com/accounts/test</code>
                                    </div>
                                </div>
                                <div style="margin-top: 15px; text-align: center;">
                                    <button type="button" onclick="testPayment()" class="test-payment-btn" style="
                                        background: #17a2b8;
                                        color: white;
                                        border: none;
                                        padding: 8px 16px;
                                        border-radius: 5px;
                                        cursor: pointer;
                                        font-size: 0.9rem;
                                    ">
                                        <i class="fas fa-play"></i> Probar Pago Rápido
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div id="bank-payment" class="payment-method-content">
                            <div class="form-group">
                                <label for="bankAccount">Cuenta Bancaria</label>
                                <input type="text" id="bankAccount" name="bankAccount" placeholder="Número de cuenta bancaria">
                            </div>
                            <div class="form-group">
                                <label for="routingNumber">Código de Enrutamiento</label>
                                <input type="text" id="routingNumber" name="routingNumber" placeholder="Código de enrutamiento bancario">
                            </div>
                        </div>
                        
                        <div id="crypto-payment" class="payment-method-content">
                            <div class="form-group">
                                <label for="cryptoAddress">Dirección de Criptomoneda</label>
                                <input type="text" id="cryptoAddress" name="cryptoAddress" placeholder="0x... o bc1...">
                            </div>
                            <div class="form-group">
                                <label for="cryptoType">Tipo de Criptomoneda</label>
                                <select id="cryptoType" name="cryptoType">
                                    <option value="BTC">Bitcoin (BTC)</option>
                                    <option value="ETH">Ethereum (ETH)</option>
                                    <option value="XRP">Ripple (XRP)</option>
                                    <option value="USDC">USD Coin (USDC)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- Resumen del Pago -->
                    <div class="payment-summary">
                        <h3>Resumen del Pago</h3>
                        <div class="summary-item">
                            <span>Monto:</span>
                            <span id="summaryAmount">$0.00</span>
                        </div>
                        <div class="summary-item">
                            <span>Comisión:</span>
                            <span>$0.00</span>
                        </div>
                        <div class="summary-item total">
                            <span>Total:</span>
                            <span id="summaryTotal">$0.00</span>
                        </div>
                    </div>

                    <!-- Botón de Pago Interledger -->
                    <button type="submit" class="pay-button ilp-pay-button">
                        <i class="fas fa-network-wired"></i>
                        <span class="button-text">Pagar con Interledger</span>
                        <div class="ilp-loading" style="display: none;">
                            <div class="loading-spinner"></div>
                            <span>Procesando con Interledger...</span>
                        </div>
                    </button>
                    
                    <!-- Información de Interledger -->
                    <div class="ilp-info">
                        <i class="fas fa-info-circle"></i>
                        <p>Los pagos con Interledger son instantáneos, seguros y sin fronteras. No hay comisiones ocultas.</p>
                    </div>
                </form>
            </div>

            <!-- Características -->
            <div class="features">
                <h3>¿Por qué elegir ConectaEdu?</h3>
                <div class="features-grid">
                    <div class="feature">
                        <i class="fas fa-bolt"></i>
                        <h4>Instantáneo</h4>
                        <p>Pagos en tiempo real con Interledger</p>
                    </div>
                    <div class="feature">
                        <i class="fas fa-globe"></i>
                        <h4>Sin Fronteras</h4>
                        <p>Pagos internacionales sin restricciones</p>
                    </div>
                    <div class="feature">
                        <i class="fas fa-coins"></i>
                        <h4>Multi-Moneda</h4>
                        <p>Soporte para múltiples monedas y criptos</p>
                    </div>
                    <div class="feature">
                        <i class="fas fa-shield-alt"></i>
                        <h4>Descentralizado</h4>
                        <p>Protocolo abierto y sin intermediarios</p>
                    </div>
                </div>
            </div>
        </main>

        <!-- Footer -->
        <footer class="footer">
            <p>&copy; 2024 ConectaEdu. Todos los derechos reservados.</p>
            <div class="footer-links">
                <a href="#">Términos y Condiciones</a>
                <a href="#">Política de Privacidad</a>
                <a href="#">Soporte</a>
            </div>
        </footer>
    </div>

    <!-- Modal de Confirmación -->
    <div id="confirmationModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <i class="fas fa-check-circle"></i>
                <h2>¡Pago Exitoso!</h2>
            </div>
            <div class="modal-body">
                <p>Tu pago ha sido procesado correctamente.</p>
                <div class="receipt">
                    <h3>Comprobante de Pago</h3>
                    <div class="receipt-item">
                        <span>ID de Transacción:</span>
                        <span id="transactionId"></span>
                    </div>
                    <div class="receipt-item">
                        <span>Estudiante:</span>
                        <span id="receiptStudent"></span>
                    </div>
                    <div class="receipt-item">
                        <span>Concepto:</span>
                        <span id="receiptConcept"></span>
                    </div>
                    <div class="receipt-item">
                        <span>Monto:</span>
                        <span id="receiptAmount"></span>
                    </div>
                    <div class="receipt-item">
                        <span>Fecha:</span>
                        <span id="receiptDate"></span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button id="printReceipt" class="btn-secondary">
                    <i class="fas fa-print"></i> Imprimir
                </button>
                <button id="newPayment" class="btn-primary">
                    <i class="fas fa-plus"></i> Nuevo Pago
                </button>
            </div>
        </div>
    </div>

    <script src="interledger-payment.js"></script>
    <script src="script.js"></script>
</body>
</html>
