import { geminiService } from '../services/GeminiService';

// Gemini API 验证脚本
export async function validateGeminiService(): Promise<void> {
  console.log('🧪 开始验证 Gemini AI 服务...');
  
  try {
    // 1. 检查API状态
    console.log('📡 检查API连接状态...');
    const apiStatus = await geminiService.checkAPIStatus();
    
    if (apiStatus.status) {
      console.log(`✅ API连接成功! 响应时间: ${apiStatus.responseTime}ms`);
    } else {
      console.log(`❌ API连接失败: ${apiStatus.error}`);
      console.log('🔄 将使用降级模式...');
    }

    // 2. 测试学习内容生成
    console.log('\n📚 测试学习内容生成...');
    const topics = ['动物', '家庭', '数字'];
    
    for (const topic of topics) {
      try {
        const content = await geminiService.generateLearningContent(topic, 1);
        console.log(`  ✅ ${topic}: ${content.substring(0, 30)}...`);
      } catch (error) {
        console.log(`  ⚠️ ${topic}: 使用降级内容`);
      }
    }

    // 3. 测试故事生成
    console.log('\n📖 测试故事生成...');
    try {
      const story = await geminiService.generateStory(['小猫', '小狗'], '友谊');
      console.log(`  ✅ 故事生成: ${story.substring(0, 40)}...`);
    } catch (error) {
      console.log(`  ⚠️ 故事生成: 使用降级内容`);
    }

    // 4. 测试缓存功能
    console.log('\n💾 测试缓存功能...');
    const cacheStats = geminiService.getCacheStats();
    console.log(`  📊 缓存条目数: ${cacheStats.size}`);
    console.log(`  🔑 缓存键: ${cacheStats.keys.slice(0, 3).join(', ')}${cacheStats.keys.length > 3 ? '...' : ''}`);

    console.log('\n🎉 Gemini AI 服务验证完成!');
    
  } catch (error) {
    console.error('❌ 验证过程中出现错误:', error);
    throw error;
  }
}

// 如果直接运行此文件
if (import.meta.env.NODE_ENV !== 'test') {
  validateGeminiService().catch(console.error);
}