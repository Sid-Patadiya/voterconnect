import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import React, { useCallback, useRef } from 'react';
import {RootStackScreenProps} from '@utils/navigation';
import BaseLayout from '@components/containers/BaseLayout';
import WebView from 'react-native-webview';
import { PAYMENT_URL } from '@utils/constants';
import { Colors } from '@utils/theme';

const WebviewScreen: React.FC<RootStackScreenProps<'WebviewScreen'>> = () => {

  const webViewRef = useRef<WebView>(null);

  const handleOnNavigationStateChange = useCallback(() => {
},[]);

const handleOnMessage = useCallback((event:any) => {
    console.log("onMessage",event);
},[]);

  const loadingComponent = () => {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator
          size={'large'}
          color={Colors.light.PRIMARY_COLOR}
        />
      </View>
    )
  }

  return (
    <BaseLayout>
      <View style={{flex: 1, backgroundColor: '#fff'}}>
        <WebView
           ref={webViewRef}
           source={{ uri: PAYMENT_URL }}
           javaScriptEnabled={true}
           domStorageEnabled={true}
           allowFileAccess={false}
           allowFileAccessFromFileURLs={false}
           allowsFullscreenVideo={true}
           accessibilityRole={'tab'}
           startInLoadingState={true}
           javaScriptCanOpenWindowsAutomatically={true}
           cacheEnabled={true}
           cacheMode={'LOAD_DEFAULT'}
           contentMode={'mobile'}
           allowUniversalAccessFromFileURLs={false}
           allowsBackForwardNavigationGestures={false}
           bounces={false}
           allowsLinkPreview={true}
           dataDetectorTypes={'none'}
           useWebView2={true}
           onError={(e) => console.log(e, "eeee")}
           showsVerticalScrollIndicator={false}
           scrollEnabled={true}
           scalesPageToFit={false}
           renderLoading={loadingComponent}
           onMessage={handleOnMessage}
           onNavigationStateChange={handleOnNavigationStateChange}
        />
      </View>
    </BaseLayout>
  );
};

export default WebviewScreen;
