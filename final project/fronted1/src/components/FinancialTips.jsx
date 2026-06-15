import { useState } from 'react';

const FinancialTips = () => {
  const tips = [
    {
      icon: '💡',
      title: '50/30/20 Rule',
      text: 'Allocate 50% to needs, 30% to wants, and 20% to savings for a balanced budget.'
    },
    {
      icon: '📱',
      title: 'Track Every Rupee',
      text: 'Small expenses add up quickly. Recording every purchase helps identify spending leaks.'
    },
    {
      icon: '🎯',
      title: 'Set Monthly Goals',
      text: 'Having clear financial goals keeps you motivated and on track with your budget.'
    },
  ];

  const [randomTip] = useState(() => tips[Math.floor(Math.random() * tips.length)]);

  return (
    <div className="glass-card" id="financial-tips">
      <div className="glass-card-header">
        <h3 className="glass-card-title">
          <span className="icon">💡</span> Smart Tip
        </h3>
      </div>

      <div className="tip-card">
        <div className="tip-icon">{randomTip.icon}</div>
        <div className="tip-content">
          <h4>{randomTip.title}</h4>
          <p>{randomTip.text}</p>
        </div>
      </div>
    </div>
  );
};

export default FinancialTips;
