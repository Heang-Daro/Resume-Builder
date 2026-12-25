import React from 'react';
import OnyxTimelineTemplate from '../OnyxTimelineTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const OnyxTimelineTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: OnyxTimelineTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/onyxTimeline.png',
  component: OnyxTimelineTemplateWrapper,
  config,
  theme: config.theme,
};
