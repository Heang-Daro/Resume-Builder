import React from 'react';
import SlateHeaderTemplate from '../SlateHeaderTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const SlateHeaderTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: SlateHeaderTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/slateHeader.png',
  component: SlateHeaderTemplateWrapper,
  config,
  theme: config.theme,
};
