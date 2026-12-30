import React from 'react';
import DiagonalTealTemplate from '../DiagonalTealTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const DiagonalTealTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: DiagonalTealTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/diagonalTeal.png',
  component: DiagonalTealTemplateWrapper,
  config,
  theme: config.theme,
};
