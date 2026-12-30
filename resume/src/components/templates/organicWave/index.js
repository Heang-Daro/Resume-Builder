import React from 'react';
import OrganicWaveTemplate from '../OrganicWaveTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const OrganicWaveTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: OrganicWaveTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/organicWave.png',
  component: OrganicWaveTemplateWrapper,
  config,
  theme: config.theme,
};
