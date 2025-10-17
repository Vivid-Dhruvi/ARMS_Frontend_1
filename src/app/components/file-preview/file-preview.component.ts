import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { NzImageModule } from 'ng-zorro-antd/image';


@Component({
  selector: 'app-file-preview',
  standalone: true,
  imports: [
    NzImageModule,
    CommonModule
  ],
  templateUrl: './file-preview.component.html',
  styleUrl: './file-preview.component.scss'
})
export class FilePreviewComponent implements OnInit{
  @Input() fileUrl: string = '';

  ngOnInit(): void {

    console.log("FilePreviewComponent", this.fileUrl)
  }
}
