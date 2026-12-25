import React from 'react';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const WeddingTemplate = (props) => {
  const bg = config?.background?.gradient || config?.background?.color || '#fff7ed';
  const accent = props?.accentColor || config?.colors?.primary || '#be123c';

  return React.createElement(
    'div',
    {
      style: {
        background: bg,
        padding: 24,
        minHeight: '100%',
        borderRadius: 18,
        fontFamily: props?.fontFamily || config?.font?.family || 'Georgia',
      },
    },
    React.createElement(
      'div',
      {
        style: {
          borderRadius: 16,
          background: '#ffffff',
          padding: 20,
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
        },
      },
      React.createElement('div', {
        style: { height: 8, width: 120, background: accent, borderRadius: 999 },
      }),
      React.createElement('div', {
        style: { height: 12, width: '70%', background: '#f3f4f6', marginTop: 12, borderRadius: 999 },
      }),
      React.createElement('div', {
        style: { height: 10, width: '90%', background: '#f3f4f6', marginTop: 10, borderRadius: 999 },
      }),
      React.createElement(
        'div',
        { style: { display: 'flex', gap: 12, marginTop: 18 } },
        React.createElement(
          'div',
          { style: { flex: 1, borderRadius: 12, background: '#fff1f2', padding: 12 } },
          React.createElement('div', {
            style: { height: 8, width: '60%', background: accent, borderRadius: 999 },
          }),
          React.createElement('div', {
            style: { height: 8, width: '90%', background: '#f3f4f6', marginTop: 8, borderRadius: 999 },
          }),
          React.createElement('div', {
            style: { height: 8, width: '80%', background: '#f3f4f6', marginTop: 8, borderRadius: 999 },
          })
        ),
        React.createElement(
          'div',
          { style: { flex: 1, borderRadius: 12, background: '#fdf2f8', padding: 12 } },
          React.createElement('div', {
            style: { height: 8, width: '70%', background: accent, borderRadius: 999 },
          }),
          React.createElement('div', {
            style: { height: 8, width: '85%', background: '#f3f4f6', marginTop: 8, borderRadius: 999 },
          })
        )
      )
    )
  );
};

const WeddingTemplateWrapper = (props) => {
  return React.createElement(TemplateRenderer, {
    component: WeddingTemplate,
    config,
    ...props,
  });
};

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/wedding.png',
  component: WeddingTemplateWrapper,
  config,
  theme: config.theme,
};
