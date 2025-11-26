/**
 * 考试逻辑模块
 * 负责试卷生成、答题记录、判分等核心功能
 */

const Exam = {
  // 当前试卷
  paper: [],
  
  // 用户答案 {questionIndex: answer}
  answers: {},
  
  // 当前题目索引
  currentIndex: 0,
  
  // 考试开始时间
  startTime: null,
  
  // 考试结束时间
  endTime: null,
  
  /**
   * 生成新试卷
   * @param {Number|Array} config - 总题数 或 章节分配数组
   * @returns {Array} 试卷题目数组
   */
  generatePaper(config) {
    if (typeof config === 'number') {
      // 按比例抽题
      this.paper = QuestionBank.selectQuestionsProportionally(config);
    } else if (Array.isArray(config)) {
      // 按指定分配抽题
      this.paper = QuestionBank.selectQuestionsByDistribution(config);
    } else {
      throw new Error('无效的配置参数');
    }
    
    // 重置状态
    this.answers = {};
    this.currentIndex = 0;
    this.startTime = new Date();
    this.endTime = null;
    
    // 保存到本地
    this.savePaper();
    
    return this.paper;
  },

  /**
   * 保存试卷到本地
   */
  savePaper() {
    Utils.saveToStorage('currentPaper', {
      paper: this.paper,
      answers: this.answers,
      currentIndex: this.currentIndex,
      startTime: this.startTime
    });
  },

  /**
   * 从本地恢复试卷
   * @returns {Boolean} 是否成功恢复
   */
  restorePaper() {
    const saved = Utils.getFromStorage('currentPaper');
    if (saved && saved.paper && saved.paper.length > 0) {
      this.paper = saved.paper;
      this.answers = saved.answers || {};
      this.currentIndex = saved.currentIndex || 0;
      this.startTime = saved.startTime ? new Date(saved.startTime) : new Date();
      this.endTime = null;
      return true;
    }
    return false;
  },

  /**
   * 清除当前试卷
   */
  clearPaper() {
    this.paper = [];
    this.answers = {};
    this.currentIndex = 0;
    this.startTime = null;
    this.endTime = null;
    Utils.removeFromStorage('currentPaper');
  },

  /**
   * 获取当前题目
   * @returns {Object} 当前题目对象
   */
  getCurrentQuestion() {
    if (this.currentIndex >= 0 && this.currentIndex < this.paper.length) {
      return this.paper[this.currentIndex];
    }
    return null;
  },

  /**
   * 获取指定索引的题目
   * @param {Number} index - 题目索引
   * @returns {Object} 题目对象
   */
  getQuestion(index) {
    if (index >= 0 && index < this.paper.length) {
      return this.paper[index];
    }
    return null;
  },

  /**
   * 跳转到指定题目
   * @param {Number} index - 题目索引
   * @returns {Boolean} 是否成功
   */
  goToQuestion(index) {
    if (index >= 0 && index < this.paper.length) {
      this.currentIndex = index;
      this.savePaper();
      return true;
    }
    return false;
  },

  /**
   * 下一题
   * @returns {Boolean} 是否成功
   */
  nextQuestion() {
    if (this.currentIndex < this.paper.length - 1) {
      this.currentIndex++;
      this.savePaper();
      return true;
    }
    return false;
  },

  /**
   * 上一题
   * @returns {Boolean} 是否成功
   */
  prevQuestion() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.savePaper();
      return true;
    }
    return false;
  },

  /**
   * 记录答案
   * @param {Number} index - 题目索引
   * @param {String} answer - 答案
   */
  saveAnswer(index, answer) {
    this.answers[index] = answer;
    this.savePaper();
  },

  /**
   * 获取答案
   * @param {Number} index - 题目索引
   * @returns {String} 答案
   */
  getAnswer(index) {
    return this.answers[index] || null;
  },

  /**
   * 获取当前题目的答案
   * @returns {String} 答案
   */
  getCurrentAnswer() {
    return this.getAnswer(this.currentIndex);
  },

  /**
   * 获取答题进度
   * @returns {Object} {answered: 已答数, total: 总数, percentage: 百分比}
   */
  getProgress() {
    const answered = Object.keys(this.answers).length;
    const total = this.paper.length;
    return {
      answered,
      total,
      percentage: Utils.percentage(answered, total, 0)
    };
  },

  /**
   * 获取未答题列表
   * @returns {Array} 未答题索引数组
   */
  getUnansweredQuestions() {
    const unanswered = [];
    for (let i = 0; i < this.paper.length; i++) {
      if (!this.answers.hasOwnProperty(i)) {
        unanswered.push(i);
      }
    }
    return unanswered;
  },

  /**
   * 是否已答完所有题目
   * @returns {Boolean}
   */
  isAllAnswered() {
    return this.getUnansweredQuestions().length === 0;
  },

  /**
   * 交卷并计算成绩
   * @returns {Object} 成绩结果
   */
  submit() {
    this.endTime = new Date();
    
    // 计算成绩
    const result = this.calculateScore();
    
    // 保存成绩到历史
    this.saveToHistory(result);
    
    // 清除当前试卷
    this.clearPaper();
    
    return result;
  },

  /**
   * 计算成绩
   * @returns {Object} 成绩对象
   */
  calculateScore() {
    let correctCount = 0;
    const errors = [];
    const chapterStats = {};
    
    this.paper.forEach((question, index) => {
      const userAnswer = this.answers[index];
      const isCorrect = userAnswer === question.answer;
      
      if (isCorrect) {
        correctCount++;
      } else {
        errors.push({
          index,
          question,
          userAnswer: userAnswer || '未作答',
          correctAnswer: question.answer
        });
      }
      
      // 统计各章节情况
      const chapter = question.chapter || '未分类';
      if (!chapterStats[chapter]) {
        chapterStats[chapter] = {
          total: 0,
          correct: 0
        };
      }
      chapterStats[chapter].total++;
      if (isCorrect) {
        chapterStats[chapter].correct++;
      }
    });
    
    const total = this.paper.length;
    const score = Utils.percentage(correctCount, total, 0);
    
    // 计算用时
    const duration = this.endTime - this.startTime;
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);
    
    return {
      score,
      correctCount,
      total,
      errorCount: errors.length,
      errors,
      chapterStats,
      startTime: this.startTime,
      endTime: this.endTime,
      duration: `${minutes}分${seconds}秒`
    };
  },

  /**
   * 保存成绩到历史记录
   * @param {Object} result - 成绩对象
   */
  saveToHistory(result) {
    const history = Utils.getFromStorage('examHistory', []);
    
    history.unshift({
      id: Utils.generateId(),
      date: Utils.formatDate(this.endTime),
      score: result.score,
      correctCount: result.correctCount,
      total: result.total,
      duration: result.duration,
      chapterStats: result.chapterStats
    });
    
    // 只保留最近20条记录
    if (history.length > 20) {
      history.splice(20);
    }
    
    Utils.saveToStorage('examHistory', history);
  },

  /**
   * 获取历史记录
   * @returns {Array} 历史记录数组
   */
  getHistory() {
    return Utils.getFromStorage('examHistory', []);
  },

  /**
   * 清除历史记录
   */
  clearHistory() {
    Utils.removeFromStorage('examHistory');
  },

  /**
   * 获取答题卡数据
   * @returns {Array} 答题卡数组
   */
  getAnswerSheet() {
    return this.paper.map((question, index) => ({
      index,
      number: index + 1,
      answered: this.answers.hasOwnProperty(index),
      answer: this.answers[index] || null,
      type: question.type
    }));
  }
};
