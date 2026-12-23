import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateGroupDto } from './dto/create.group.dto';
import { map } from 'rxjs';
import { Roles } from '../../generated/prisma/enums';

@Injectable()
export class GroupsService {
    constructor(private prisma: PrismaService) {}

    async createGroup(payload: CreateGroupDto, user: any) {

            const existCourse = await this.prisma.course.findFirst({
                where:{
                    id : payload.course_id,
                    branch_id : user.branch_id
                }
            })

            if(!existCourse){
                throw new NotFoundException("Course not found whit this branch")
            }

            const existRoom = await this.prisma.room.findFirst({
                where:{
                    id : payload.room_id,
                    branch_id : user.branch_id
                }
            })

            if(!existRoom){
                throw new NotFoundException("Room not found whit this branch")
            }

            if(payload.teacherIds){
                let teachers = await this.prisma.user.findMany({
                    where:{
                        role : Roles.teacher,
                        branch_id: user.branch_id
                    },select : {
                        id : true
                    }
                })
               let ids = teachers.map(teacher => teacher.id)
               payload.teacherIds.forEach(id => {
                if(!ids.includes(id)){
                    throw new BadRequestException(`${id }- idli teacherni qo'sholmisan!`)
                }
               })
            }

            if(payload.studentIds){
                let students = await this.prisma.user.findMany({
                    where:{
                        role : Roles.student,
                        branch_id: user.branch_id
                    },select : {
                        id : true
                    }
                })
               let ids = students.map(student => student.id)
               payload.studentIds.forEach(id => {
                if(!ids.includes(id)){
                    throw new BadRequestException(`${id }- idli studentni qo'sholmisan!`)
                }
               })
            }

        // await this.prisma.group.create({
        //     data: {
        //         name: payload.name,
        //         course_id: payload.course_id,
        //         room_id: payload.room_id,
        //         week_days: payload.week_days,
        //         start_time: payload.start_time,
        //         start_date: new Date(payload.start_date),
        //         branch_id: user.branch_id,
        //         groupTeachers:{
        //             create: payload.teacherIds?.map(teacherId => ({
        //                 teacher_id : teacherId,
        //                 branch_id : user.branch_id
        //             })) 
        //         },
        //         groupStudents:{
        //             create : payload.studentIds?.map(studentId => ({
        //                 student_id: studentId,
        //                 branch_id : user.branch_id
        //             }))
        //         }
        //     }
        // })

        return {
            success: true,
            message: "Group created!"
        }
    }
}