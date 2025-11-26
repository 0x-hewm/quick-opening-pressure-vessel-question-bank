/**
 * 题库管理模块
 * 负责加载、统计、筛选题库数据
 */

const QuestionBank = {
  // 题库数据
  data: null,
  
  // 章节信息
  chapters: [],
  
  /**
   * 加载题库数据
   * @returns {Promise} 题库数据
   */
  async load() {
    try {
      const response = await fetch('./data/questions.json');
      if (!response.ok) {
        throw new Error('加载题库失败');
      }
      this.data = await response.json();
      this.analyzeChapters();
      return this.data;
    } catch (error) {
      console.error('加载题库数据失败:', error);
      throw error;
    }
  },

  /**
   * 分析章节信息
   */
  analyzeChapters() {
    if (!this.data) return;
    
    const chapterMap = new Map();
    
    // 统计每个章节的题目
    this.data.questions.forEach(question => {
      const chapterName = question.chapter || '未分类';
      if (!chapterMap.has(chapterName)) {
        chapterMap.set(chapterName, {
          name: chapterName,
          questions: [],
          total: 0,
          judgmentCount: 0,
          choiceCount: 0
        });
      }
      
      const chapter = chapterMap.get(chapterName);
      chapter.questions.push(question);
      chapter.total++;
      
      if (question.type === '判断题') {
        chapter.judgmentCount++;
      } else if (question.type === '单选题') {
        chapter.choiceCount++;
      }
    });
    
    // 转换为数组并排序
    this.chapters = Array.from(chapterMap.values()).sort((a, b) => {
      // 按章节名称排序
      return a.name.localeCompare(b.name, 'zh-CN');
    });
  },

  /**
   * 获取章节列表
   * @returns {Array} 章节信息数组
   */
  getChapters() {
    return this.chapters.map(chapter => ({
      name: chapter.name,
      total: chapter.total,
      judgmentCount: chapter.judgmentCount,
      choiceCount: chapter.choiceCount
    }));
  },

  /**
   * 根据章节名称获取题目
   * @param {String} chapterName - 章节名称
   * @returns {Array} 题目数组
   */
  getQuestionsByChapter(chapterName) {
    const chapter = this.chapters.find(c => c.name === chapterName);
    return chapter ? [...chapter.questions] : [];
  },

  /**
   * 按章节分配抽取题目
   * @param {Array} distribution - 章节分配数组 [{name: '章节名', count: 数量}]
   * @returns {Array} 抽取的题目数组
   */
  selectQuestionsByDistribution(distribution) {
    const selected = [];
    
    distribution.forEach(item => {
      const chapterQuestions = this.getQuestionsByChapter(item.name);
      const count = Math.min(item.count, chapterQuestions.length);
      
      if (count > 0) {
        const selectedFromChapter = Utils.randomSelect(chapterQuestions, count);
        selected.push(...selectedFromChapter);
      }
    });
    
    // 打乱顺序
    return Utils.shuffle(selected);
  },

  /**
   * 随机抽取指定数量的题目 (按章节比例)
   * @param {Number} totalCount - 总题数
   * @returns {Array} 抽取的题目数组
   */
  selectQuestionsProportionally(totalCount) {
    if (!this.data || this.chapters.length === 0) {
      return [];
    }
    
    // 使用 getDefaultDistribution 获取分配方案（已经处理了总数对齐）
    const distribution = this.getDefaultDistribution(totalCount);
    
    return this.selectQuestionsByDistribution(distribution);
  },

  /**
   * 获取默认的章节分配
   * @param {Number} totalCount - 总题数
   * @returns {Array} 章节分配数组
   */
  getDefaultDistribution(totalCount) {
    if (!this.data || this.chapters.length === 0) {
      return [];
    }
    
    const totalQuestions = this.data.total;
    const distribution = this.chapters.map(chapter => {
      const ratio = chapter.total / totalQuestions;
      const count = Math.round(totalCount * ratio);
      return {
        name: chapter.name,
        count: Math.min(count, chapter.total),
        maxCount: chapter.total
      };
    });
    
    // 调整总数，确保各章节题数之和等于总题数
    let actualTotal = distribution.reduce((sum, item) => sum + item.count, 0);
    let diff = totalCount - actualTotal;
    
    // 如果有差异，从题目最多的章节开始调整
    if (diff !== 0) {
      // 按章节题目总数降序排序，优先调整题目多的章节
      const sortedIndices = distribution
        .map((item, index) => ({ index, maxCount: item.maxCount }))
        .sort((a, b) => b.maxCount - a.maxCount);
      
      for (const { index } of sortedIndices) {
        if (diff === 0) break;
        
        const item = distribution[index];
        if (diff > 0) {
          // 需要增加题数
          const canAdd = item.maxCount - item.count;
          const addCount = Math.min(diff, canAdd);
          item.count += addCount;
          diff -= addCount;
        } else {
          // 需要减少题数
          const canSubtract = item.count;
          const subtractCount = Math.min(-diff, canSubtract);
          item.count -= subtractCount;
          diff += subtractCount;
        }
      }
    }
    
    return distribution;
  },

  /**
   * 验证章节分配是否有效
   * @param {Array} distribution - 章节分配数组
   * @returns {Object} {valid: Boolean, errors: Array}
   */
  validateDistribution(distribution) {
    const errors = [];
    
    distribution.forEach(item => {
      const chapter = this.chapters.find(c => c.name === item.name);
      if (!chapter) {
        errors.push(`章节 "${item.name}" 不存在`);
        return;
      }
      
      if (item.count < 0) {
        errors.push(`章节 "${item.name}" 的题目数不能为负数`);
      }
      
      if (item.count > chapter.total) {
        errors.push(`章节 "${item.name}" 的题目数超过最大值 (${chapter.total})`);
      }
    });
    
    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * 根据ID获取题目
   * @param {Number} id - 题目ID
   * @returns {Object} 题目对象
   */
  getQuestionById(id) {
    if (!this.data) return null;
    return this.data.questions.find(q => q.id === id);
  },

  /**
   * 获取题库统计信息
   * @returns {Object} 统计信息
   */
  getStatistics() {
    if (!this.data) return null;
    
    return {
      title: this.data.title,
      total: this.data.total,
      source: this.data.source,
      update: this.data.update,
      chapterCount: this.chapters.length,
      chapters: this.getChapters()
    };
  }
};
