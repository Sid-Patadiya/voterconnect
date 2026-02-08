import {View, SafeAreaView, StyleSheet} from 'react-native';
import React, {memo, useContext} from 'react';
import {Colors} from '@utils/theme';
import {ThemeContext} from '@context/ThemeContext';

const BaseLayout: React.FC<{children: React.ReactNode}> = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const contextValue = useContext(ThemeContext);

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>{children}</View>
    </SafeAreaView>
  );
};

export default BaseLayout;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors[theme].BACKGROUND,
    },
  });
