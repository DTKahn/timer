import * as WebBrowser from 'expo-web-browser';
import { Platform, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';

export const ABOUT_URL = 'https://colorchime.com/about';

/**
 * The Settings row that leads to the About page (public/about.html), which isn't part of the app.
 * On the web it's a real link (react-native-web renders an <a>), so the browser loads the page and
 * search engines can follow it. On iOS and Android it opens the live page in a browser sheet.
 */
export function AboutLink() {
  const web = Platform.OS === 'web';
  return (
    <ThemedText
      type="small"
      themeColor="textSecondary"
      role="link"
      accessibilityLabel="About Color Chime"
      style={styles.link}
      // `href` is react-native-web only; not in RN's types.
      {...(web ? { href: '/about' } : { onPress: () => WebBrowser.openBrowserAsync(ABOUT_URL) })}>
      About Color Chime
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  link: { alignSelf: 'center', paddingVertical: 4, textDecorationLine: 'underline' },
});
