import type { CSSProperties } from 'vue';

export interface ApiRow {
    prop: string;
    desc: string;
    type: string;
    defaultVal?: string;
    required?: boolean;
}

export const sectionStyle: CSSProperties = {
    marginBottom: '36px',
    padding: '24px',
    background: 'var(--animal-bg-panel)',
    borderRadius: '12px',
    border: '1px solid var(--animal-border-color-light)',
};

export const sectionTitleStyle: CSSProperties = {
    fontSize: '18px',
    fontWeight: 600,
    color: 'var(--animal-text-color-container)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
};

export const tagStyle: CSSProperties = {
    fontSize: '10px',
    padding: '2px 8px',
    borderRadius: '20px',
    background: 'var(--animal-bg-color-secondary)',
    color: 'var(--demo-tag-text)',
    fontWeight: 500,
};

export const labelStyle: CSSProperties = {
    fontSize: '14px',
    color: 'var(--animal-text-color-icon)',
    marginTop: '20px',
    marginBottom: '20px',
    fontWeight: 500,
};

export const demoBodyStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
};

export const demoBoxStyle: CSSProperties = {
    marginTop: '12px',
    padding: '16px',
    background: 'var(--demo-sample-bg)',
    borderRadius: '12px',
    border: '1px solid var(--animal-border-color-light)',
};

export const textStyle: CSSProperties = {
    fontSize: '13px',
    color: 'var(--animal-text-color-muted)',
    margin: 0,
};

export const demoDashedBoxStyle: CSSProperties = {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px',
    background: 'var(--animal-bg-dashed)',
    border: '1px dashed var(--demo-sample-border)',
    borderRadius: '18px',
};

export const codeLabelStyle: CSSProperties = {
    fontSize: '14px',
    fontWeight: 600,
    color: '#e7e4e0',
    marginBottom: 0,
    padding: '6px 12px',
    background: '#3d3028',
    borderRadius: '10px 10px 0 0',
    display: 'inline-block',
};
