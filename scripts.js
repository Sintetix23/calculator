// Estado da calculadora
let currentOperand = '0';
let previousOperand = '';
let operation = null;
let justComputed = false;

// Mapeamento de teclas para ações
const keyMap = {
    '0': '0',
    '1': '1',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
    '9': '9',
    '.': 'decimal',
    ',': 'decimal',
    '+': 'add',
    '-': 'subtract',
    '*': 'multiply',
    '/': 'divide',
    'x': 'multiply',
    '%': 'percent',
    'Enter': 'equals',
    '=': 'equals',
    'Backspace': 'delete',
    'Escape': 'clear'
};

// Função para arredondar para dígitos significativos (~12)
function roundToSignificantDigits(num, digits = 12) {
    if (!Number.isFinite(num) || num === 0) {
        return num;
    }
    const d = Math.ceil(Math.log10(Math.abs(num)));
    const power = Math.pow(10, digits - d);
    return Math.round(num * power) / power;
}

// Formatar current para display (evitar notação científica durante edição)
function formatCurrentForDisplay(value) {
    if (value === 'Erro') return 'Erro';
    return value;
}

// Formatar resultado/previous para display (permitir exponencial para grandes/pequenos)
function formatResultForDisplay(value) {
    const num = parseFloat(value);
    if (!Number.isFinite(num)) return value;
    if (Math.abs(num) >= 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
        return num.toExponential(6);
    }
    // Limpa zeros à direita se houver ponto decimal
    let out = num.toString();
    if (out.includes('.')) {
        out = out.replace(/\.0+$/, '').replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.$/, '');
    }
    return out;
}

// Obter símbolo da operação
function getOperationSymbol(op) {
    switch (op) {
        case 'add': return '+';
        case 'subtract': return '−';
        case 'multiply': return '×';
        case 'divide': return '÷';
        default: return '';
    }
}

// Atualizar display
function updateDisplay() {
    const currentDisplay = document.querySelector('.current-operand');
    const previousDisplay = document.querySelector('.previous-operand');
    if (!currentDisplay || !previousDisplay) return;

    currentDisplay.textContent = formatCurrentForDisplay(currentOperand);
    if (operation && previousOperand !== '') {
        previousDisplay.textContent = `${formatResultForDisplay(previousOperand)} ${getOperationSymbol(operation)}`;
    } else {
        previousDisplay.textContent = '';
    }
}

// Computar operação
function compute() {
    if (!operation) return;

    const prev = parseFloat(previousOperand);
    const curr = parseFloat(currentOperand);
    if (!Number.isFinite(prev) || !Number.isFinite(curr)) return;

    let result;
    switch (operation) {
        case 'add':
            result = prev + curr;
            break;
        case 'subtract':
            result = prev - curr;
            break;
        case 'multiply':
            result = prev * curr;
            break;
        case 'divide':
            if (curr === 0) {
                currentOperand = 'Erro';
                previousOperand = '';
                operation = null;
                justComputed = false;
                updateDisplay();
                return;
            }
            result = prev / curr;
            break;
        default:
            return;
    }

    result = roundToSignificantDigits(result, 12);

    currentOperand = String(result);
    previousOperand = '';
    operation = null;
    justComputed = true;
    updateDisplay();
}

// Limpar tudo
function clearAll() {
    currentOperand = '0';
    previousOperand = '';
    operation = null;
    justComputed = false;
    updateDisplay();
}

// Deletar último dígito
function deleteLast() {
    if (justComputed) return; // Após '=', DEL não altera
    if (currentOperand === 'Erro') {
        currentOperand = '0';
        updateDisplay();
        return;
    }
    if (currentOperand.length > 1) {
        currentOperand = currentOperand.slice(0, -1);
        if (currentOperand === '-' || currentOperand === '') currentOperand = '0';
    } else {
        currentOperand = '0';
    }
    updateDisplay();
}

// Anexar número
function appendNumber(number) {
    if (currentOperand === 'Erro') currentOperand = '0';

    if (justComputed) {
        currentOperand = number;
        justComputed = false;
    } else if (currentOperand === '0') {
        currentOperand = number;
    } else {
        currentOperand += number;
    }
    updateDisplay();
}

// Inserir decimal
function inputDecimal() {
    if (currentOperand === 'Erro') currentOperand = '0';
    if (justComputed) {
        currentOperand = '0.';
        justComputed = false;
        updateDisplay();
        return;
    }
    if (!currentOperand.includes('.')) {
        currentOperand += '.';
        updateDisplay();
    }
}

// Escolher operação
function chooseOperation(op) {
    if (currentOperand === '' || currentOperand === 'Erro') return;

    if (previousOperand !== '' && operation && !justComputed) {
        compute();
    }

    operation = op;
    previousOperand = currentOperand;
    currentOperand = '';
    justComputed = false;
    updateDisplay();
}

// Calcular percentual
function calculatePercent() {
    if (currentOperand === '' || currentOperand === 'Erro') return;

    const curr = parseFloat(currentOperand);
    if (!Number.isFinite(curr)) return;

    if (operation && previousOperand !== '') {
        const prev = parseFloat(previousOperand);
        if (!Number.isFinite(prev)) return;
        currentOperand = String(prev * (curr / 100));
    } else {
        currentOperand = String(curr / 100);
    }
    updateDisplay();
}

// Alternar sinal
function toggleSign() {
    if (currentOperand === '0' || currentOperand === '' || currentOperand === 'Erro') return;
    if (currentOperand.startsWith('-')) {
        currentOperand = currentOperand.slice(1);
    } else {
        currentOperand = '-' + currentOperand;
    }
    updateDisplay();
}

// Manipular ação
function handleAction(action) {
    switch (action) {
        case '0': case '1': case '2': case '3': case '4':
        case '5': case '6': case '7': case '8': case '9':
            appendNumber(action);
            break;
        case 'decimal':
            inputDecimal();
            break;
        case 'add': case 'subtract': case 'multiply': case 'divide':
            chooseOperation(action);
            break;
        case 'equals':
            compute();
            break;
        case 'clear':
            clearAll();
            break;
        case 'delete':
            deleteLast();
            break;
        case 'percent':
            calculatePercent();
            break;
        case 'toggle-sign':
            toggleSign();
            break;
        default:
            break;
    }
}

// Manipular teclado
function handleKeyboard(e) {
    const key = e.key;
    if (Object.prototype.hasOwnProperty.call(keyMap, key)) {
        e.preventDefault();
        handleAction(keyMap[key]);
    }
}

// Inicializar listeners quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.btn').forEach((button) => {
        button.addEventListener('click', () => {
            const action = button.getAttribute('data-action');
            if (action) handleAction(action);
        });
    });

    document.addEventListener('keydown', handleKeyboard);

    updateDisplay();
});