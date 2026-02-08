import * as React from 'react';
import Svg, {Defs, LinearGradient, Stop, Path, G} from 'react-native-svg';

const TruthSocialIcon = props => (
  <Svg
    fill="none"
    height={props?.height}
    viewBox="0 0 92 93"
    width={props?.width}
    xmlns="http://www.w3.org/2000/svg">
    <G fill={props?.fill}>
      <Path d="m69.4436 55.7158h-12.6721v10.3703h12.6721z" />
      <Path d="m64.4875 37.7948v-10.4735h-25.8215v38.6637h13.1797v-28.1902z" />
      <Path d="m21.0508 27.3213h12.6524v10.4709h-12.6524z" />
    </G>
  </Svg>
);

export default TruthSocialIcon;
