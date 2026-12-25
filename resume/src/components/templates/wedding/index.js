import React from 'react';
import WeddingTemplate from '../WeddingTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const WeddingTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: WeddingTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/wedding.png',
  component: WeddingTemplateWrapper,
  config,
  theme: config.theme,
};
