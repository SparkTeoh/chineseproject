import React from 'react';

function SimpleApp() {
  return (
    <div 
      style={{
        padding: '50px',
        backgroundColor: '#ff0000',
        color: '#ffffff',
        fontSize: '24px',
        fontWeight: 'bold',
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <h1 style={{ fontSize: '36px', marginBottom: '20px' }}>
        🎉 测试页面成功！
      </h1>
      <p style={{ fontSize: '18px', lineHeight: '1.5' }}>
        如果您能看到这个红色页面，说明React应用正在工作。
      </p>
      <button 
        onClick={() => {
          alert('按钮功能正常！');
          console.log('按钮被点击了');
        }}
        style={{
          padding: '15px 30px',
          fontSize: '16px',
          backgroundColor: '#ffffff',
          color: '#ff0000',
          border: '2px solid #ffffff',
          borderRadius: '8px',
          cursor: 'pointer',
          marginTop: '20px'
        }}
      >
        点击测试功能
      </button>
      <div style={{ marginTop: '30px', fontSize: '14px' }}>
        <p>✅ React 组件渲染正常</p>
        <p>✅ JavaScript 执行正常</p>
        <p>✅ 样式应用正常</p>
        <p>当前时间: {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
}

export default SimpleApp;