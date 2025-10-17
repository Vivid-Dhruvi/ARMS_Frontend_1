import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { CommonModule } from '@angular/common';

export interface StepsProperties {
  type?: 'dots' | 'numbers' | 'navigation';
  currentStep: number;
  direction?: 'horizontal' | 'vertical';
  size?: 'default' | 'small';
  labelPlacement?: 'horizontal' | 'vertical';
  data: Array<{ label: string; description?: string }>;
  status?: Array<{ step: number; label: 'wait' | 'process' | 'finish' | 'error' }>;
  stepBlockFunction?: Array<{ step: number; callback: () => boolean }>;
  stepIcons?: string[];
  onFinish?: () => void;
}

@Component({
  selector: 'app-steps',
  standalone: true,
  imports: [
    CommonModule,
    NzStepsModule,
    NzPopoverModule
  ],
  templateUrl: './steps.component.html',
  styleUrl: './steps.component.scss'
})
export class StepsComponent implements OnInit, OnChanges {
  @Input() config: StepsProperties = {
    type: 'numbers',
    currentStep: 0,
    data: []
  };
  @Input() currentStep: number = 0;
  @Output() stepChange = new EventEmitter<number>();

  ngOnInit(): void {
    this.config.currentStep = this.currentStep - 1;
  }

  ngOnChanges(): void {
    console.log('ngOnChanges', this.currentStep, this.config);
    this.config.currentStep = this.currentStep - 1;
  }

  goToStep(index: number) {
    const blocker = this.config.stepBlockFunction?.find(sb => sb.step === index + 1);
    if (blocker && blocker.callback && !blocker.callback()) {
      return;
    }

    this.config.currentStep = index;
    this.stepChange.emit(index);
  }

  nextStep() {
    if (this.config.currentStep < this.config.data.length - 1) {
      this.goToStep(this.config.currentStep + 1);
    } else {
      this.config.onFinish?.();
    }
  }

  prevStep() {
    if (this.config.currentStep > 0) {
      this.goToStep(this.config.currentStep - 1);
    }
  }

  getStatus(index: number): 'wait' | 'process' | 'finish' | 'error' {
    // Use status array if provided, otherwise fallback to default logic
    const found = this.config.status?.find(s => s.step === index + 1);
    if (found) return found.label;
    if (index < this.config.currentStep) return 'finish';
    if (index === this.config.currentStep) return 'process';
    return 'wait';
  }

  onStepAction(index: number): void {
    const callback = this.config?.stepBlockFunction?.find(sb => sb.step === index + 1)?.callback;
    if (typeof callback === 'function') {
      callback();
    }
  }
}
