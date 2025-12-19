// --- MODULO ESTATICO: LOGICA CIENTÍFICA/GEOMÉTRICA ---
class ScienceLogic {
  
  static sin(angle) {
    return Math.sin(angle * (Math.PI / 180));
  }
  static cos(angle) {
    return Math.cos(angle * (Math.PI / 180));
  }
  static tan(angle) {
    // OPERADOR DE COMPARACIÓN Y LÓGICO
    if (angle % 90 === 0 && angle % 180 !== 0) {
      return "ERROR (Indefinido)"; 
    }
    return Math.tan(angle * (Math.PI / 180));
  }

  static calculateArea(type, value1, value2 = null) {
    const v1 = parseFloat(value1);
    const v2 = parseFloat(value2);
    
    // OPERADOR LÓGICO (OR ||): Garantiza que el input no sea cero o negativo.
    if (v1 <= 0 || (v2 !== null && v2 <= 0)) {
      return "ERROR: Medida debe ser > 0";
    }

    switch (type) {
      case 'area-sq':
        const area = v1 * (v2 || v1);
        // EJEMPLO DE COMPARACIÓN
        const isLarge = area > 100;
        return isLarge ? `${area} (Grande!)` : `${area} (Pequeño)`;
        
      case 'area-circ': 
        return Math.PI * v1 * v1;
        
      case 'perim-sq': 
        return v1 * 4;
        
      default:
        return 'Invalid Type';
    }
  }

  static feetToMeters(feet) {
    // OPERADOR LÓGICO NOT (!): Comprueba si el valor es válido.
    if (!feet || isNaN(feet) || feet < 0) return "ERROR: Valor Inválido";
    return feet * 0.3048;
  }
}

// --- CLASE 1: LOGICA DE LA CALCULADORA (El Motor) ---
class Calculator {
  constructor(previousOperandText, currentOperandText, container) {
    this.previousOperandText = previousOperandText;
    this.currentOperandText = currentOperandText;
    this.container = container;
    this.mode = 'standard'; 
    this.history = []; // Se agregó historial
    this.clear();
  }

  clear() {
    this.currentOperand = '';
    this.previousOperand = '';
    this.operation = undefined;
    this.pendingGeometryArgs = []; 
    // Asegura que el modo visual se mantenga al limpiar
    this.container.className = `calculator-grid mode-${this.mode}`; 
  }
  
  switchMode() {
    const modes = ['standard', 'scientific', 'geometry'];
    const currentIndex = modes.indexOf(this.mode);
    this.mode = modes[(currentIndex + 1) % modes.length];
    
    this.container.className = `calculator-grid mode-${this.mode}`;
    this.clear();
    this.updateDisplay();
    return this.mode;
  }
  
  appendNumber(number) {
    if (number === '.' && this.currentOperand.includes('.')) return;
    this.currentOperand = this.currentOperand.toString() + number.toString();
  }

  delete() {
    this.currentOperand = this.currentOperand.toString().slice(0, -1);
  }

  chooseOperation(operation) {
    if (this.currentOperand === '') return;
    if (this.previousOperand !== '') {
      this.compute();
    }
    this.operation = operation;
    this.previousOperand = this.currentOperand;
    this.currentOperand = '';
  }

  // MÉTODO compute() CLAVE PARA EL BOTÓN IGUAL
  compute() {
    let computation;
    const prev = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);
    
    // VALIDACIÓN CLAVE: Si no hay números o operación, ¡no hace nada!
    if (isNaN(prev) || isNaN(current) || this.operation === undefined) return;

    switch (this.operation) {
      case '+': computation = prev + current; break;
      case '-': computation = prev - current; break;
      case '×': computation = prev * current; break;
      case '÷': 
        if (current === 0) {
          computation = 'Error: ÷ 0'; 
        } else {
          computation = prev / current;
        }
        break;
      default: return;
    }

    this.history.push(`${this.getDisplayNumber(prev)} ${this.operation} ${this.getDisplayNumber(current)} = ${this.getDisplayNumber(computation)}`);
    this.currentOperand = computation;
    this.operation = undefined;
    this.previousOperand = '';
  }

  chooseFunction(type, value) {
    const operand = parseFloat(this.currentOperand);
    
    if (type === 'sin' || type === 'cos' || type === 'tan') {
      const result = ScienceLogic[type](operand);
      this.currentOperand = result;
      this.previousOperand = `${type}(${operand}°)`;
      this.updateDisplay();
    } else if (value === 'π') {
      this.currentOperand = Math.PI;
      this.updateDisplay();
    } else if (type === 'ft-to-m') {
      const result = ScienceLogic.feetToMeters(operand);
      this.currentOperand = result;
      this.previousOperand = `${operand} ft → ${this.getDisplayNumber(result)} m`;
      this.updateDisplay();
    } else if (type.startsWith('area-') || type.startsWith('perim-')) {
      // Si ya hay un cálculo, se asume que es el primer argumento
      if (this.currentOperand !== '') {
          this.pendingGeometryArgs.push(operand);
      }
      
      this.previousOperand = `${type}: ${this.pendingGeometryArgs.join(', ')}`;
      this.currentOperand = ''; 
      
      // La lógica compleja para áreas se dispara al tener suficientes inputs
      const requiredInputs = (type === 'area-sq') ? 2 : 1;
      
      if (this.pendingGeometryArgs.length === requiredInputs) {
        const result = ScienceLogic.calculateArea(
          type, 
          this.pendingGeometryArgs[0], 
          this.pendingGeometryArgs[1]
        );
        this.currentOperand = result;
        this.previousOperand = '';
        this.pendingGeometryArgs = [];
        this.updateDisplay();
      }
    }
  }
  
  getDisplayNumber(number) {
    // Permite que se muestren textos de error ('Error: ÷ 0')
    if (typeof number === 'string') return number; 
    if (number === undefined || number === null) return '';

    const stringNumber = number.toString();
    const integerDigits = parseFloat(stringNumber.split('.')[0]);
    const decimalDigits = stringNumber.split('.')[1];
    let integerDisplay;
    
    if (isNaN(integerDigits)) {
      integerDisplay = '';
    } else {
      integerDisplay = integerDigits.toLocaleString('es', { maximumFractionDigits: 0 });
    }
    
    if (decimalDigits != null) {
      return `${integerDisplay}.${decimalDigits}`;
    } else {
      return integerDisplay;
    }
  }

  updateDisplay() {
    this.currentOperandText.innerText = this.getDisplayNumber(this.currentOperand);
    if (this.operation != null) {
      this.previousOperandText.innerText = 
        `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
    } else {
      this.previousOperandText.innerText = '';
    }
  }
}

// --- CLASE 2: CONTROLADOR DE LA INTERFAZ (La Vista y Animaciones) ---
class UIController {
  constructor(calculator) {
    this.calculator = calculator;
    this.modal = document.getElementById('modal');
    this.historyContent = document.getElementById('history-content');
    this.closeButton = this.modal.querySelector('.close-button');
    this.showHistoryButton = document.getElementById('show-history');
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.showHistoryButton.addEventListener('click', () => this.openModal());
    this.closeButton.addEventListener('click', () => this.closeModal());
    window.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.closeModal();
      }
    });
  }

  openModal() {
    this.updateHistoryContent();
    this.modal.classList.add('open');
  }

  closeModal() {
    this.modal.classList.remove('open');
  }

  updateHistoryContent() {
    const history = this.calculator.history;
    if (history.length === 0) {
      this.historyContent.innerHTML = '<p>No hay historial de cálculos.</p>';
      return;
    }
    this.historyContent.innerHTML = history
      .slice().reverse() // Muestra los más recientes primero
      .map(entry => `<p>${entry}</p>`)
      .join('');
  }
}

// --- CÓDIGO DE ARRANQUE (MAIN) ---
document.addEventListener('DOMContentLoaded', () => {
  
  const numberButtons = document.querySelectorAll('[data-number]');
  const operationButtons = document.querySelectorAll('[data-operation]');
  const equalsButton = document.querySelector('[data-equals]');
  const deleteButton = document.querySelector('[data-delete]');
  const allClearButton = document.querySelector('[data-all-clear]');
  const previousOperandText = document.querySelector('[data-previous-operand]');
  const currentOperandText = document.querySelector('[data-current-operand]');
  const container = document.querySelector('[data-calculator-container]');
  const modeSwitchButton = document.querySelector('[data-mode-switch]');
  const functionButtons = document.querySelectorAll('[data-function], [data-is-const="true"]'); 
  const geometryButtons = document.querySelectorAll('[data-geometry]'); 

  const calculator = new Calculator(previousOperandText, currentOperandText, container);
  const uiController = new UIController(calculator); 

  // Conexión de Eventos:
  
  // Números y Operaciones (sin cambios)
  numberButtons.forEach(button => {
    button.addEventListener('click', () => { calculator.appendNumber(button.innerText); calculator.updateDisplay(); });
  });

  operationButtons.forEach(button => {
    button.addEventListener('click', () => { calculator.chooseOperation(button.innerText); calculator.updateDisplay(); });
  });

  // FUNCIÓN IGUAL (ERROR CORREGIDO AQUÍ)
  equalsButton.addEventListener('click', () => { 
    // Aseguramos que se llama al método compute() de la instancia calculator
    calculator.compute(); 
    calculator.updateDisplay(); 
  });
  
  // Modo, Funciones y Controles (sin cambios)
  modeSwitchButton.addEventListener('click', () => {
    const newMode = calculator.switchMode();
    modeSwitchButton.innerText = newMode.toUpperCase();
  });
  
  functionButtons.forEach(button => {
    button.addEventListener('click', () => {
      const type = button.dataset.function || 'constant';
      calculator.chooseFunction(type, button.innerText);
    });
  });

  geometryButtons.forEach(button => {
    button.addEventListener('click', () => {
      calculator.chooseFunction(button.dataset.geometry);
    });
  });

  deleteButton.addEventListener('click', () => { calculator.delete(); calculator.updateDisplay(); });
  allClearButton.addEventListener('click', () => { calculator.clear(); calculator.updateDisplay(); });

  calculator.updateDisplay();
});