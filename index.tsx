import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Short, ShortProps} from './Short';

const Root: React.FC = () => <Composition<ShortProps>
  id="Short" component={Short} durationInFrames={1800} fps={30} width={1080} height={1920}
  defaultProps={{story: 'pesca-maravilhosa'}}
/>;
registerRoot(Root);
