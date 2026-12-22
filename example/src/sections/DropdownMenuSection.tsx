import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Dialog, DropdownMenu, Pressable, Text, toast } from 'rn-neo';

const SORTS = ['Newest first', 'Oldest first', 'Title'];

export default function DropdownMenuSection() {
  const [sort, setSort] = useState('Newest first');
  const [showDone, setShowDone] = useState(true);
  const [renaming, setRenaming] = useState(false);

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.text}>
          <Text fontWeight="bold" fontSize="lg">
            Packing list
          </Text>
          <Text>14 items, 9 done</Text>
        </View>

        <DropdownMenu
          align="end"
          trigger={
            <Pressable
              accessibilityLabel="Packing list actions"
              backgroundColor="surface"
              hitSlop={6}
            >
              <Text fontWeight="bold">•••</Text>
            </Pressable>
          }
          items={[
            { label: 'Rename', onPress: () => setRenaming(true) },
            {
              label: 'Duplicate',
              onPress: () => toast.success('List duplicated'),
            },
            { label: 'Share', disabled: true },
            'separator',
            {
              label: 'Delete list',
              destructive: true,
              onPress: () => toast.error('List deleted'),
            },
          ]}
        />
      </Card>

      <DropdownMenu
        title="Sort and filter"
        trigger={
          <Pressable>
            <Text color="onPrimary" fontWeight="bold">
              {sort}
            </Text>
          </Pressable>
        }
        items={[
          ...SORTS.map((label) => ({
            label,
            checked: label === sort,
            onPress: () => setSort(label),
          })),
          'separator',
          {
            label: 'Show finished items',
            checked: showDone,
            onPress: () => setShowDone((shown) => !shown),
          },
        ]}
      />

      <Dialog
        visible={renaming}
        onClose={() => setRenaming(false)}
        title="Rename list"
        footer={
          <Pressable onPress={() => setRenaming(false)}>
            <Text color="onPrimary" fontWeight="bold">
              Done
            </Text>
          </Pressable>
        }
      >
        <Text>Opened from the menu, once the menu was gone.</Text>
      </Dialog>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: {
    flex: 1,
  },
});
