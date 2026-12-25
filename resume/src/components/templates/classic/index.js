import React from 'react';
import ClassicTemplate from '../ClassicTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const ClassicTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: ClassicTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/classic.png',
  component: ClassicTemplateWrapper,
  config,
  theme: config.theme,
};
