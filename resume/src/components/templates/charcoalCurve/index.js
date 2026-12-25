import React from 'react';
import CharcoalCurveTemplate from '../CharcoalCurveTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const CharcoalCurveTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: CharcoalCurveTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/charcoalCurve.png',
  component: CharcoalCurveTemplateWrapper,
  config,
  theme: config.theme,
};
