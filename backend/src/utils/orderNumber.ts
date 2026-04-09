export const formatOrderNumber = (sequence: number, date = new Date()): string => {
  const year = date.getFullYear();
  const paddedSequence = sequence.toString().padStart(4, '0');
  return `DM-${year}-${paddedSequence}`;
};

export const generateOrderNumber = (existingOrderCount: number, date = new Date()): string => {
  return formatOrderNumber(existingOrderCount + 1, date);
};
