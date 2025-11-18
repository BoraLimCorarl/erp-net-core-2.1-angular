import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { ClassServiceProxy, CreateClassInput, UpdateClassInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editClassModal',
    templateUrl: './edit-class-modal.component.html',
    styleUrls: ['./class.component.css']
})
export class EditClassModalComponent extends AppComponentBase implements OnInit{


    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editClassModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    textPlaceholder: string = this.l("SelectParentClass");
    isSubmitted: boolean = false;
    model: CreateClassInput;
    modelEdit: UpdateClassInput;
    constructor(
        injector: Injector,
        private _classService: ClassServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateClassInput();
        this.model = new CreateClassInput();
    }

    public show(params: any) {
        this.active = true;
        this.id = params.id;
        this.model.className = params.className;
        this.model.classParent = params.classParent;
        this.model.parentClassId = params.parentClassId ? params.parentClassId.toString() : null;
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.classParent = this.model.classParent;
        this.modelEdit.parentClassId = this.model.classParent ? this.model.parentClassId : null;
        this.modelEdit.className = this.model.className;
        this.modelEdit.id = this.id;
        this._classService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateClassInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }

}
