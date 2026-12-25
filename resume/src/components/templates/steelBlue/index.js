import React from 'react';
import SteelBlueTemplate from '../SteelBlueTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const SteelBlueTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: SteelBlueTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/steelBlue.png',
  component: SteelBlueTemplateWrapper,
  config,
  theme: config.theme,
};
