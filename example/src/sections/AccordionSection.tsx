import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Pressable,
  Text,
} from 'rn-neo';

export default function AccordionSection() {
  const [filters, setFilters] = useState<string[]>(['size']);
  const [ingredients, setIngredients] = useState(2);

  return (
    <View style={styles.section}>
      <Accordion defaultValue="park">
        <AccordionItem value="unlock">
          <AccordionTrigger>How do I unlock a bike?</AccordionTrigger>
          <AccordionContent>
            Scan the code on the handlebar. The lock opens by itself after a
            second or two.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="park">
          <AccordionTrigger>Where can I park?</AccordionTrigger>
          <AccordionContent>
            At any bike rack inside the blue line on the map. Close the lock by
            hand and wait for the beep.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="refund" disabled>
          <AccordionTrigger>Refunds (coming soon)</AccordionTrigger>
          <AccordionContent>Not available yet.</AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Several open at once, controlled */}
      <Accordion multiple value={filters} onChange={setFilters}>
        <AccordionItem value="size">
          <AccordionTrigger activeBackgroundColor="secondary">
            Size
          </AccordionTrigger>
          <AccordionContent style={styles.sizes}>
            {['S', 'M', 'L'].map((size) => (
              <Badge key={size} backgroundColor="background">
                {size}
              </Badge>
            ))}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="ingredients">
          <AccordionTrigger
            activeBackgroundColor="secondary"
            indicator={showOrHide}
          >
            Ingredients
          </AccordionTrigger>
          <AccordionContent style={styles.ingredients}>
            {Array.from({ length: ingredients }, (_, index) => (
              <Text key={index}>Ingredient {index + 1}</Text>
            ))}
            <Pressable onPress={() => setIngredients((count) => count + 1)}>
              <Text align="center" color="onPrimary" fontWeight="bold">
                Add one
              </Text>
            </Pressable>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </View>
  );
}

const showOrHide = (open: boolean) => (
  <Text color={open ? 'onSecondary' : 'onSurface'} fontWeight="bold">
    {open ? 'Hide' : 'Show'}
  </Text>
);

const styles = StyleSheet.create({
  section: {
    gap: 24,
  },
  sizes: {
    flexDirection: 'row',
    gap: 8,
  },
  ingredients: {
    gap: 8,
  },
});
