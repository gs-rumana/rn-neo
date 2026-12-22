import {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  Platform,
  StyleSheet,
  type TextInputProps,
  type TextStyle,
  useWindowDimensions,
} from 'react-native';

import Input, { type InputRef } from '../Input';

import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { useSpacingStyles } from '../../core/hooks/styles/useSpacingStyles';

import { resolveFontSize } from '../../resolvers/text';

import type { TextareaProps } from '../../typings/components';

/** The parts of the DOM's `HTMLTextAreaElement` that are used here. */
type TextareaElement = {
  offsetHeight: number;
  scrollHeight: number;
  style: { height: string; marginBottom: string; overflow: string };
};

const web = Platform.OS === 'web';

// What React Native uses when no font size is set.
const DEFAULT_FONT_SIZE = 14;

// useEffect only on the server, where neither runs, to avoid the SSR warning.
const useIsomorphicLayoutEffect =
  web && !('document' in globalThis) ? useEffect : useLayoutEffect;

const toNumber = (value: unknown) => (typeof value === 'number' ? value : 0);

const Textarea = memo(
  forwardRef<InputRef, TextareaProps>(
    (
      {
        rows = 4,
        maxRows,

        style,

        padding = 'md',
        paddingBottom,
        paddingTop,
        paddingVertical,

        onChange,
        onLayout,

        ...props
      },
      ref
    ) => {
      const { config } = useNeo();
      const { fontScale } = useWindowDimensions();

      const inputRef = useRef<InputRef>(null);
      useImperativeHandle(ref, () => inputRef.current as InputRef, []);

      const spacingStyles = useSpacingStyles({
        padding,
        paddingBottom,
        paddingTop,
        paddingVertical,
      });
      const borderStyles = useBorderStyles(props);

      const own: TextStyle = StyleSheet.flatten(style) ?? {};
      const box: TextStyle = { ...spacingStyles, ...borderStyles, ...own };

      const fontSize =
        own.fontSize ??
        resolveFontSize(props.fontSize, config.fontSize) ??
        DEFAULT_FONT_SIZE;
      // Fonts differ in how tall a line is, so it is set to be able to count in lines.
      const lineHeight = own.lineHeight ?? Math.round(fontSize * 1.4);

      const scale =
        props.allowFontScaling === false
          ? 1
          : Math.min(fontScale, props.maxFontSizeMultiplier || Infinity);

      const borders =
        toNumber(box.borderTopWidth ?? box.borderWidth) +
        toNumber(box.borderBottomWidth ?? box.borderWidth);
      const paddings =
        toNumber(box.paddingTop ?? box.paddingVertical ?? box.padding) +
        toNumber(box.paddingBottom ?? box.paddingVertical ?? box.padding);

      const heightOf = (lines: number) =>
        lines * lineHeight * scale + paddings + borders;

      const minHeight = heightOf(rows);
      const maxHeight = heightOf(Math.max(rows, maxRows ?? rows));

      const grows = maxHeight > minHeight;

      // A native input is as tall as its text by itself. A web one has to be measured.
      const [textHeight, setTextHeight] = useState(0);

      const measure = () => {
        const node = inputRef.current as unknown as TextareaElement | null;

        if (!web || !grows || !node) {
          return;
        }

        const { height, marginBottom, overflow } = node.style;
        const taken = node.offsetHeight;

        // `scrollHeight` is never less than the height, so that is taken away
        // for a moment. The margin takes its place, or a page that is scrolled
        // to the end would jump up.
        node.style.marginBottom = `${taken}px`;
        node.style.overflow = 'hidden';
        node.style.height = '0px';

        const measured = node.scrollHeight;

        node.style.height = height;
        node.style.overflow = overflow;
        node.style.marginBottom = marginBottom;

        setTextHeight(measured);
      };

      // Runs before the browser paints, and after every render, because the
      // text, the font and the padding can all have changed.
      useIsomorphicLayoutEffect(measure);

      // Without a `value` nothing renders while typing.
      const handleChange: TextInputProps['onChange'] = (event) => {
        measure();
        onChange?.(event);
      };

      // Another width breaks the lines in other places.
      const handleLayout: TextInputProps['onLayout'] = (event) => {
        measure();
        onLayout?.(event);
      };

      return (
        <Input
          ref={inputRef}
          {...props}
          multiline
          padding={padding}
          paddingBottom={paddingBottom}
          paddingTop={paddingTop}
          paddingVertical={paddingVertical}
          onChange={handleChange}
          onLayout={handleLayout}
          style={[
            styles.textarea,
            { lineHeight },
            web || !grows
              ? {
                  height: Math.min(
                    Math.max(textHeight + borders, minHeight),
                    maxHeight
                  ),
                }
              : { minHeight, maxHeight },
            style,
          ]}
        />
      );
    }
  )
);

Textarea.displayName = 'Textarea';

export default Textarea;

const styles = StyleSheet.create({
  textarea: {
    // Android puts the text in the middle otherwise.
    verticalAlign: 'top',
  },
});
