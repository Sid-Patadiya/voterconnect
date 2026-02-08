import { ActivityIndicator, View } from 'react-native'
import React, { memo } from 'react';
import ReactNativeModal from 'react-native-modal';
import { Colors, DEVICE_HEIGHT_STATUSBAR, DEVICE_WIDTH } from '@utils/theme';

const ScreenModalLoader : React.FC<{isVisiable : boolean}> = ({isVisiable = false}) => {
  return (
    <ReactNativeModal
        isVisible={isVisiable}
        statusBarTranslucent={true}
        deviceHeight={DEVICE_HEIGHT_STATUSBAR}
        deviceWidth={DEVICE_WIDTH}
        backdropColor='rgba(0,0,0,0.7)'
        animationIn={'fadeIn'}
        animationOut={'fadeOut'}
    >
        <View style={{alignItems:'center',justifyContent:'center',flex : 1}}>
            <ActivityIndicator color={Colors.dark.WHITE} size={'large'} />
        </View>
    </ReactNativeModal>
  )
}

export default memo(ScreenModalLoader);