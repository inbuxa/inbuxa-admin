/*
 * SPDX-FileCopyrightText: 2020 Stalwart Labs LLC <hello@stalw.art>
 * SPDX-FileCopyrightText: 2026 Coffey Labs LLC
 *
 * SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-SEL
 *
 * Modified by Coffey Labs in 2026 for INBUXA.
 */

import type { Dashboard } from '@/features/dashboard/types/schema';

export interface Schema {
  objects: Record<string, ObjectType>;
  schemas: Record<string, ObjectSchema>;
  fields: Record<string, Fields>;
  forms: Record<string, Form>;
  lists: Record<string, List>;
  enums: Record<string, EnumVariant[]>;
  dashboards: Dashboard[];
  layouts: Layout[];
}

type ObjectType = ObjectTypeSingleton | ObjectTypeObject | ObjectTypeView;

export interface ObjectTypeSingleton {
  type: 'singleton';
  description: string;
  permissionPrefix: string;
  enterprise?: boolean;
}

export interface ObjectTypeObject {
  type: 'object';
  description: string;
  permissionPrefix: string;
  enterprise?: boolean;
}

interface ObjectTypeView {
  type: 'view';
  objectName: string;
}

type ObjectSchema = ObjectSchemaSingle | ObjectSchemaMultiple;

interface ObjectSchemaSingle {
  type: 'single';
  schemaName: string;
}

interface ObjectSchemaMultiple {
  type: 'multiple';
  variants: ObjectVariant[];
}

export interface ObjectVariant {
  name: string;
  label: string;
  schemaName?: string;
}

export interface Fields {
  properties: Record<string, Field>;
  defaults?: Record<string, unknown>;
}

export interface Field {
  description: string;
  type: FieldType;
  update: FieldUpdate;
  enterprise?: boolean;
}

type FieldUpdate = 'mutable' | 'immutable' | 'serverSet';

export type FieldType =
  | FieldTypeString
  | FieldTypeNumber
  | FieldTypeUtcDateTime
  | FieldTypeBoolean
  | FieldTypeEnum
  | FieldTypeBlobId
  | FieldTypeObjectId
  | FieldTypeObject
  | FieldTypeObjectList
  | FieldTypeSet
  | FieldTypeMap;

interface FieldTypeString {
  type: 'string';
  format: StringFormat;
  minLength?: number;
  maxLength?: number;
  nullable?: boolean;
}

interface FieldTypeNumber {
  type: 'number';
  format: NumberFormat;
  min?: number;
  max?: number;
  nullable?: boolean;
}

interface FieldTypeUtcDateTime {
  type: 'utcDateTime';
  nullable?: boolean;
}

interface FieldTypeBoolean {
  type: 'boolean';
}

interface FieldTypeEnum {
  type: 'enum';
  enumName: string;
  nullable?: boolean;
}

interface FieldTypeBlobId {
  type: 'blobId';
}

interface FieldTypeObjectId {
  type: 'objectId';
  objectName: string;
  nullable?: boolean;
}

interface FieldTypeObject {
  type: 'object';
  objectName: string;
  nullable?: boolean;
  /** inbuxa: on an x:Expression, the constants it may evaluate to and the variables it may read. */
  expression?: { constants: string[]; variables: string[] };
}

interface FieldTypeObjectList {
  type: 'objectList';
  objectName: string;
  minItems?: number;
  maxItems?: number;
}

interface FieldTypeSet {
  type: 'set';
  class: ScalarType;
  minItems?: number;
  maxItems?: number;
}

interface FieldTypeMap {
  type: 'map';
  keyClass: ScalarType;
  valueClass: MapValueType;
  minItems?: number;
  maxItems?: number;
}

export type ScalarType = ScalarTypeString | ScalarTypeObjectId | ScalarTypeEnum;

interface ScalarTypeString {
  type: 'string';
  format: StringFormat;
  minLength?: number;
  maxLength?: number;
}

interface ScalarTypeObjectId {
  type: 'objectId';
  objectName: string;
}

interface ScalarTypeEnum {
  type: 'enum';
  enumName: string;
}

export type MapValueType = MapValueTypeString | MapValueTypeNumber | MapValueTypeEnum | MapValueTypeObject;

interface MapValueTypeString {
  type: 'string';
  format: StringFormat;
  minLength?: number;
  maxLength?: number;
}

interface MapValueTypeNumber {
  type: 'number';
  format: NumberFormat;
  min?: number;
  max?: number;
}

interface MapValueTypeEnum {
  type: 'enum';
  enumName: string;
}

interface MapValueTypeObject {
  type: 'object';
  objectName: string;
}

export type StringFormat =
  | 'string'
  | 'ipAddress'
  | 'ipNetwork'
  | 'socketAddress'
  | 'emailAddress'
  | 'secret'
  | 'secretText'
  | 'uri'
  | 'color'
  | 'text'
  | 'html';

export type NumberFormat = 'integer' | 'unsignedInteger' | 'float' | 'size' | 'duration';

export interface EnumVariant {
  name: string;
  label: string;
  explanation?: string;
  color?: string;
}

export interface List {
  title: string;
  subtitle: string;
  labelProperty?: string;
  singularName: string;
  pluralName: string;
  columns: Column[];
  filters?: Filter[];
  filtersStatic?: Record<string, unknown>;
  sort?: string[];
  massActions?: MassAction[];
  itemActions?: ItemAction[];
}

export interface Column {
  name: string;
  label: string;
}

export type MassAction = MassActionSetProperty | MassActionDelete | MassActionSeparator;

interface MassActionSetProperty {
  type: 'setProperty';
  label: string;
  properties: Record<string, unknown>;
}

interface MassActionDelete {
  type: 'delete';
  label: string;
}

interface MassActionSeparator {
  type: 'separator';
}

export type ItemAction =
  ItemActionDelete | ItemActionSetProperty | ItemActionQuery | ItemActionView | ItemActionSeparator;

interface ItemActionDelete {
  type: 'delete';
  label: string;
}

interface ItemActionSetProperty {
  type: 'setProperty';
  label: string;
  properties: Record<string, unknown>;
}

interface ItemActionQuery {
  type: 'query';
  label: string;
  objectName: string;
  fieldName: string;
}

interface ItemActionView {
  type: 'view';
  label: string;
  objectName: string;
}

interface ItemActionSeparator {
  type: 'separator';
}

export type Filter = FilterText | FilterEnum | FilterInteger | FilterDate | FilterObjectId;

interface FilterText {
  type: 'text';
  field: string;
  label: string;
}

interface FilterEnum {
  type: 'enum';
  field: string;
  enumName: string;
  label: string;
}

interface FilterInteger {
  type: 'integer';
  field: string;
  label: string;
}

interface FilterDate {
  type: 'date';
  field: string;
  label: string;
}

interface FilterObjectId {
  type: 'objectId';
  field: string;
  objectName: string;
  label: string;
}

export interface Form {
  title?: string;
  subtitle?: string;
  sections: FormSection[];
}

export interface FormSection {
  title?: string;
  fields: FormField[];
}

export interface FormField {
  name: string;
  label: string;
  keyLabel?: string;
  valueLabel?: string;
  placeholder?: string;
}

export interface Layout {
  name: string;
  icon: string;
  items: LayoutItem[];
}

export type LayoutItem = LayoutItemContainer | LayoutItemLink;

interface LayoutItemContainer {
  container: {
    name: string;
    icon: string;
    items: LayoutSubItem[];
  };
}

interface LayoutItemLink {
  link: {
    name: string;
    icon: string;
    viewName: string;
  };
}

export type LayoutSubItem = LayoutSubItemContainer | LayoutSubItemLink;

interface LayoutSubItemContainer {
  type: 'container';
  name: string;
  items: LayoutSubItem[];
  /** inbuxa: protocol-level detail, drawn last and dimmed (settings-reorg). */
  advanced?: boolean;
}

interface LayoutSubItemLink {
  type: 'link';
  name: string;
  viewName: string;
}

export type { Dashboard } from '@/features/dashboard/types/schema';
