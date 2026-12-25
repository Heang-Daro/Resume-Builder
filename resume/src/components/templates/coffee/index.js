import React from 'react';
import CoffeeTemplate from '../CoffeeTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const CoffeeTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: CoffeeTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/coffee.png',
  component: CoffeeTemplateWrapper,
  config,
  theme: config.theme,
};
