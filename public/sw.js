// Service Worker 版本
const CACHE_VERSION = 'v1.0.0';
const CACHE_NAME = `chinese-learning-app-${CACHE_VERSION}`;

// 需要缓存的静态资源
const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/src/index.css',
  '/src/App.css',
  // 字体文件
  // 图标文件
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
];

// API缓存策略
const API_CACHE_URLS = [
  // Gemini API 相关缓存
];

// 音频文件缓存
const AUDIO_CACHE_URLS = [
  // 音频文件将在运行时动态添加
];

// 离线页面
const OFFLINE_PAGE = '/offline.html';

// 安装事件 - 缓存静态资源
self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker 安装中...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('📦 缓存静态资源...');
        return cache.addAll(STATIC_CACHE_URLS);
      })
      .then(() => {
        console.log('✅ Service Worker 安装完成');
        // 立即激活新的 Service Worker
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('❌ Service Worker 安装失败:', error);
      })
  );
});

// 激活事件 - 清理旧缓存
self.addEventListener('activate', (event) => {
  console.log('🚀 Service Worker 激活中...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('🗑️ 删除旧缓存:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('✅ Service Worker 激活完成');
        // 立即控制所有页面
        return self.clients.claim();
      })
  );
});

// 网络请求拦截
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { url, method } = request;
  
  // 只处理 GET 请求
  if (method !== 'GET') {
    return;
  }
  
  // 处理不同类型的请求
  if (url.includes('/api/') || url.includes('generativeai')) {
    // API 请求 - 网络优先策略
    event.respondWith(handleApiRequest(request));
  } else if (url.includes('.mp3') || url.includes('.wav') || url.includes('.ogg')) {
    // 音频文件 - 缓存优先策略
    event.respondWith(handleAudioRequest(request));
  } else if (url.startsWith(self.location.origin)) {
    // 静态资源 - 缓存优先，网络回退策略
    event.respondWith(handleStaticRequest(request));
  }
});

// 处理 API 请求 - 网络优先策略
async function handleApiRequest(request) {
  const cache = await caches.open(CACHE_NAME);
  
  try {
    // 尝试网络请求
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // 缓存成功的响应（24小时过期）
      const responseClone = networkResponse.clone();
      cache.put(request, responseClone);
    }
    
    return networkResponse;
  } catch (error) {
    console.warn('🌐 网络请求失败，尝试使用缓存:', request.url);
    
    // 网络失败时使用缓存
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // 返回离线友好的错误响应
    return new Response(
      JSON.stringify({
        error: '网络连接失败，请检查网络连接',
        offline: true,
        timestamp: Date.now()
      }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache'
        }
      }
    );
  }
}

// 处理音频请求 - 缓存优先策略
async function handleAudioRequest(request) {
  const cache = await caches.open(CACHE_NAME);
  
  // 先检查缓存
  const cachedResponse = await cache.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    // 缓存中没有时，从网络获取
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // 缓存音频文件
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.warn('🎵 音频文件加载失败:', request.url);
    
    // 返回静默音频或占位符
    return new Response(new ArrayBuffer(0), {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': '0'
      }
    });
  }
}

// 处理静态资源请求 - 缓存优先策略
async function handleStaticRequest(request) {
  const cache = await caches.open(CACHE_NAME);
  
  // 先检查缓存
  const cachedResponse = await cache.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    // 缓存中没有时，从网络获取
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // 缓存静态资源
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.warn('📄 静态资源加载失败:', request.url);
    
    // 对于页面请求，返回离线页面
    if (request.destination === 'document') {
      const offlineResponse = await cache.match(OFFLINE_PAGE);
      if (offlineResponse) {
        return offlineResponse;
      }
      
      // 如果没有离线页面，返回基本的离线提示
      return new Response(
        `
        <!DOCTYPE html>
        <html lang=\"zh-CN\">
        <head>
          <meta charset=\"UTF-8\">
          <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">
          <title>离线模式 - 中文学习应用</title>
          <style>
            body {
              font-family: 'PingFang SC', sans-serif;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              margin: 0;
              padding: 20px;
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
            }
            .offline-container {
              text-align: center;
              background: rgba(255, 255, 255, 0.1);
              padding: 40px;
              border-radius: 20px;
              backdrop-filter: blur(10px);
            }
            .offline-icon {
              font-size: 4rem;
              margin-bottom: 20px;
            }
            .offline-title {
              font-size: 1.5rem;
              font-weight: bold;
              margin-bottom: 10px;
            }
            .offline-message {
              margin-bottom: 20px;
              opacity: 0.9;
            }
            .retry-button {
              background: #4CAF50;
              color: white;
              border: none;
              padding: 12px 24px;
              border-radius: 8px;
              font-size: 1rem;
              cursor: pointer;
              transition: background 0.3s;
            }
            .retry-button:hover {
              background: #45a049;
            }
          </style>
        </head>
        <body>
          <div class=\"offline-container\">
            <div class=\"offline-icon\">📱</div>
            <h1 class=\"offline-title\">离线模式</h1>
            <p class=\"offline-message\">
              当前网络连接不可用<br>
              部分功能可能受限
            </p>
            <button class=\"retry-button\" onclick=\"location.reload()\">
              重新连接
            </button>
          </div>
        </body>
        </html>
        `,
        {
          status: 200,
          statusText: 'OK',
          headers: {
            'Content-Type': 'text/html; charset=utf-8'
          }
        }
      );
    }
    
    // 其他资源返回网络错误
    return Response.error();
  }
}

// 处理推送通知
self.addEventListener('push', (event) => {
  const options = {
    body: '新的学习内容等着你！',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [200, 100, 200],
    data: {
      url: '/'
    },
    actions: [
      {
        action: 'open',
        title: '开始学习',
        icon: '/icons/icon-72x72.png'
      },
      {
        action: 'close',
        title: '稍后提醒'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('中文学习提醒', options)
  );
});

// 处理通知点击
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'open') {
    event.waitUntil(
      clients.openWindow(event.notification.data.url)
    );
  }
});

// 处理后台同步
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

// 后台同步函数
async function doBackgroundSync() {
  try {
    // 同步离线时的学习进度
    const offlineData = await getOfflineData();
    if (offlineData && offlineData.length > 0) {
      await syncOfflineData(offlineData);
      await clearOfflineData();
    }
  } catch (error) {
    console.error('后台同步失败:', error);
  }
}

// 获取离线数据
async function getOfflineData() {
  // 从 IndexedDB 或 localStorage 获取离线数据
  return [];
}

// 同步离线数据
async function syncOfflineData(data) {
  // 将离线数据同步到服务器
  console.log('同步离线数据:', data);
}

// 清理离线数据
async function clearOfflineData() {
  // 清理已同步的离线数据
  console.log('清理离线数据');
}", "original_text": ""}]