/**
 * 工具函数模块
 * 提供通用的辅助函数
 */

const Utils = {
  /**
   * 从数组中随机选择指定数量的元素
   * @param {Array} array - 源数组
   * @param {Number} count - 需要选择的数量
   * @returns {Array} 随机选择的元素数组
   */
  randomSelect(array, count) {
    if (count >= array.length) {
      return [...array];
    }
    
    const result = [];
    const used = new Set();
    
    while (result.length < count) {
      const index = Math.floor(Math.random() * array.length);
      if (!used.has(index)) {
        used.add(index);
        result.push(array[index]);
      }
    }
    
    return result;
  },

  /**
   * 打乱数组顺序 (Fisher-Yates 算法)
   * @param {Array} array - 要打乱的数组
   * @returns {Array} 打乱后的新数组
   */
  shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  },

  /**
   * 保存数据到 LocalStorage
   * @param {String} key - 键名
   * @param {*} value - 值 (会自动 JSON 序列化)
   */
  saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('保存到 LocalStorage 失败:', error);
    }
  },

  /**
   * 从 LocalStorage 读取数据
   * @param {String} key - 键名
   * @param {*} defaultValue - 默认值
   * @returns {*} 读取的值
   */
  getFromStorage(key, defaultValue = null) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch (error) {
      console.error('从 LocalStorage 读取失败:', error);
      return defaultValue;
    }
  },

  /**
   * 从 LocalStorage 删除数据
   * @param {String} key - 键名
   */
  removeFromStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('从 LocalStorage 删除失败:', error);
    }
  },

  /**
   * 格式化日期
   * @param {Date} date - 日期对象
   * @returns {String} 格式化后的日期字符串 (YYYY-MM-DD HH:mm:ss)
   */
  formatDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  },

  /**
   * 格式化时间 (仅日期)
   * @param {Date} date - 日期对象
   * @returns {String} 格式化后的日期字符串 (YYYY-MM-DD)
   */
  formatDateOnly(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * 防抖函数
   * @param {Function} func - 要防抖的函数
   * @param {Number} delay - 延迟时间(毫秒)
   * @returns {Function} 防抖后的函数
   */
  debounce(func, delay = 300) {
    let timer;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => func.apply(this, args), delay);
    };
  },

  /**
   * 节流函数
   * @param {Function} func - 要节流的函数
   * @param {Number} delay - 间隔时间(毫秒)
   * @returns {Function} 节流后的函数
   */
  throttle(func, delay = 300) {
    let lastTime = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastTime >= delay) {
        lastTime = now;
        func.apply(this, args);
      }
    };
  },

  /**
   * 深拷贝对象
   * @param {*} obj - 要拷贝的对象
   * @returns {*} 拷贝后的对象
   */
  deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }
    
    if (obj instanceof Date) {
      return new Date(obj);
    }
    
    if (obj instanceof Array) {
      return obj.map(item => this.deepClone(item));
    }
    
    const cloned = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = this.deepClone(obj[key]);
      }
    }
    return cloned;
  },

  /**
   * 计算百分比
   * @param {Number} value - 当前值
   * @param {Number} total - 总值
   * @param {Number} decimals - 小数位数
   * @returns {Number} 百分比
   */
  percentage(value, total, decimals = 0) {
    if (total === 0) return 0;
    return Number(((value / total) * 100).toFixed(decimals));
  },

  /**
   * 延迟执行
   * @param {Number} ms - 延迟时间(毫秒)
   * @returns {Promise}
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  /**
   * 生成唯一ID
   * @returns {String} 唯一ID
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
};
