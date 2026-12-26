import model from '../assets/model/labels.json';

export const modelLabels: string[] = model.labels;

export const categories = [...modelLabels, 'other'];

export function categoryName(value: string) {
  const text = value.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
